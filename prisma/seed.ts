import bcrypt from "bcryptjs";
import { addDays, isoDate, lastCompleteWeekStart } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { BOUNDARY, SHARE_LINE, toTenth } from "../src/lib/load";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.weekFile.deleteMany();
  await prisma.loadDay.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = await Promise.all(PERMISSIONS.map((item) => prisma.permission.create({ data: item })));
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description:
        "Full control of this Load Line install, including role permissions, account deletion, the weekEnabled flag, and every desk.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description:
        "Care desk. Edit load days, run LOAD_WEEK, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal desk. Log your own load score and task count, and read your own week files.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@loadline.test",
      passwordHash: adminHash,
      name: "Adele March",
      phone: "555-0148",
      address: "18 Cedar Yard, Gray Harbor",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@loadline.test",
      passwordHash: staffHash,
      name: "Samir Patel",
      phone: "555-0162",
      address: "4 Lantern Street, Gray Harbor",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@loadline.test",
      passwordHash: userHash,
      name: "Nora Keene",
      phone: "555-0177",
      address: "9 Orchard Close, Gray Harbor",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Load Line" },
      { key: "supportEmail", value: "hello@loadline.test" },
      { key: "deskName", value: "Care desk" },
      { key: "weekEnabled", value: "true" },
    ],
  });

  const memberLines = [
    {
      offset: 0,
      score: 9,
      tasks: 12,
      shift: "dawn",
      note: "Dawn shift. The wash, breakfast, and the pharmacy run stacked before nine. I counted twelve tasks by the time the house was quiet.",
    },
    {
      offset: 1,
      score: 8,
      tasks: 9,
      shift: "day",
      note: "Day shift. A clinic waiting room, the lunch tray, and a short walk in the garden. Nine tasks, and the score sat at eight.",
    },
    {
      offset: 2,
      score: 10,
      tasks: 14,
      shift: "split",
      note: "Split shift. Morning care, an afternoon appointment, and a late supper. Fourteen tasks. I marked the day at ten.",
    },
    {
      offset: 3,
      score: 7,
      tasks: 8,
      shift: "evening",
      note: "Evening shift. Eight tasks, mostly the meal and settling. The score came down to seven.",
    },
    {
      offset: 4,
      score: 8,
      tasks: 10,
      shift: "day",
      note: "Day shift. Forms, a ride to the pharmacy, and the evening wash. Ten tasks. Score eight.",
    },
    {
      offset: 5,
      score: 9,
      tasks: 11,
      shift: "evening",
      note: "Evening shift. Visitors in the afternoon and a longer settling routine. Eleven tasks. Score nine.",
    },
    {
      offset: 6,
      score: 8,
      tasks: 6,
      shift: "dawn",
      note: "Dawn shift. A quieter list: wash, breakfast, a sit, lunch, a walk to the gate, and the night note. Six tasks. Score eight.",
    },
  ];

  if (memberLines.length !== 7) throw new Error("Seed requires seven days.");
  const scoreTotal = memberLines.reduce((sum, line) => sum + line.score, 0);
  const taskTotal = memberLines.reduce((sum, line) => sum + line.tasks, 0);
  const average = toTenth(scoreTotal / memberLines.length);
  if (average.toFixed(1) !== "8.4") {
    throw new Error(`Seven days must average exactly 8.4. Computed ${average.toFixed(1)} from score total ${scoreTotal}.`);
  }

  const monday = lastCompleteWeekStart();
  for (const line of memberLines) {
    await prisma.loadDay.create({
      data: {
        userId: member.id,
        score: line.score,
        taskCount: line.tasks,
        shift: line.shift,
        note: line.note,
        loggedOn: addDays(monday, line.offset),
      },
    });
  }

  await prisma.job.create({
    data: {
      type: "LOAD_WEEK",
      payload: JSON.stringify({ userId: member.id, weekStart: isoDate(monday) }),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();

  const file = await prisma.weekFile.findUnique({
    where: { userId_weekStart: { userId: member.id, weekStart: monday } },
  });
  if (!file) throw new Error("Seed expected a week file for Nora Keene.");
  if (file.averageScore.toFixed(1) !== "8.4") {
    throw new Error(`Expected average 8.4, got ${file.averageScore}.`);
  }
  if (file.taskTotal !== taskTotal) {
    throw new Error(`Expected task total ${taskTotal}, got ${file.taskTotal}.`);
  }
  if (file.dayCount !== 7) throw new Error(`Expected 7 days in the week file, got ${file.dayCount}.`);
  if (!file.share) throw new Error("An 8.4 average must be marked for the share sentence.");
  if (!file.detail.includes(SHARE_LINE)) throw new Error("Week file must include the share sentence.");
  if (!file.detail.includes("not therapy") || !file.detail.includes("not a diagnosis")) {
    throw new Error("Week file must say it is not therapy and not a diagnosis.");
  }
  if (!file.detail.includes(String(taskTotal)) || !file.detail.includes("8.4")) {
    throw new Error("Week file detail must show 8.4 and the task total.");
  }

  const flag = await prisma.setting.findUnique({ where: { key: "weekEnabled" } });
  if (flag?.value !== "true") throw new Error("weekEnabled should be on after seed.");

  const job = await prisma.job.findFirst({
    where: { type: "LOAD_WEEK", status: "completed", payload: { contains: member.id } },
  });
  if (!job?.result.includes("8.4") || !job.result.includes(SHARE_LINE) || !job.result.includes(String(taskTotal))) {
    throw new Error("LOAD_WEEK result did not file the average, the task total, and the share sentence.");
  }

  const note = await prisma.notification.findFirst({ where: { userId: member.id } });
  if (!note?.body.includes(SHARE_LINE) || !note.body.includes(String(taskTotal))) {
    throw new Error("The week notice should include the task total and the share sentence.");
  }
  if (!note.body.includes(BOUNDARY)) throw new Error("The week notice should keep the product boundary.");

  await prisma.blogPost.create({
    data: {
      slug: "seven-scores-become-one-decimal",
      title: "Seven scores become one decimal",
      excerpt: "LOAD_WEEK adds the week's load scores, divides by the number of days, and keeps one decimal.",
      authorName: "Adele March",
      published: true,
      publishedAt: addDays(monday, -12),
      content: article([
        "Load Line treats a week as Monday through Sunday. Each day can hold one load score from 1 to 10 and one task count. LOAD_WEEK reads the days that fall inside that span and writes a single week file.",
        "The average is the scores added together, divided by how many days were logged, then rounded to one decimal place. The demonstration week on Nora Keene's desk uses the scores 9, 8, 10, 7, 8, 9, and 8. The score total is 59. Divided by 7, that is 8.428…, which rounds to 8.4.",
        "A missing day is not stored as zero. If you logged five days, the average uses five, and the file says how many days went into it. Rounding happens only on the average. The task total is a plain sum.",
        "The demonstration counts are 12, 9, 14, 8, 10, 11, and 6. Added together they come to 70. The week file stores 8.4 and 70 side by side.",
        `${BOUNDARY} The average describes the numbers you entered. It does not interpret the person you look after.`,
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "the-task-total-is-a-count",
      title: "The task total is a count",
      excerpt: "Beside the average, the week file stores how many tasks you counted. The desk does not rank them.",
      authorName: "Adele March",
      published: true,
      publishedAt: addDays(monday, -8),
      content: article([
        "A task count is the number of caregiving tasks you decided to count that day. A meal, a ride, a wash, a form, or a sitting hour can each be one task if that is the unit you keep. Load Line does not hand you a clinical list, and it does not weigh one task as more serious than another.",
        "The week file adds the daily counts into a task total. Seventy tasks across a week is a sum. It is not a grade, and it is not a statement about the person you look after.",
        "Keep the same unit from day to day if you want the total to stay readable. If you change the unit, the note on the day is the place to say so. The job will still add the numbers you saved.",
        "Staff can run LOAD_WEEK again after a day is edited. The file is replaced with the new average and the new total. When weekEnabled is off, the job records a skip and leaves the stored file untouched.",
        "The daily CSV lists each score, count, and shift. The week CSV lists the filed average, the task total, and the share sentence when the average calls for it.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "when-the-average-reaches-eight",
      title: "When the average reaches eight",
      excerpt: "An average of 8.0 or higher files one extra sentence. The sentence asks you to share the week.",
      authorName: "Adele March",
      published: true,
      publishedAt: addDays(monday, -3),
      content: article([
        `The share sentence is exact. When the one-decimal average is 8.0 or higher, LOAD_WEEK adds: ${SHARE_LINE}`,
        "An average of 8.4 meets that line, which is why the seeded week includes it. An average of 7.9 does not. A single day marked 10 does not, by itself, add the sentence. The sentence follows the week's average.",
        "The sentence asks you to share the week with someone you trust or a clinician. It does not name a condition, and it does not open a plan of care.",
        `${BOUNDARY} You can read the filed sentence on the week page, in the in-app notice, and in the week CSV.`,
        "The daily log stays a record of scores, counts, shifts, and notes. Use it when you want the raw days. Use the week file when you want the average and the total.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "the-week-enabled-flag",
      title: "The weekEnabled flag",
      excerpt: "The flag decides whether LOAD_WEEK may write a week file. It does not change the arithmetic.",
      authorName: "Adele March",
      published: false,
      publishedAt: addDays(monday, -1),
      content: article([
        "weekEnabled is a setting on the install, stored as true or false. Admins and staff who can edit settings turn it from the admin desk. The public site does not show a switch.",
        "When the flag is on, LOAD_WEEK writes or updates the week file. It also removes a file if that week no longer has any days. When the flag is off, the job writes an audit line that says the week was skipped. It does not write a new file and it does not delete the one already stored.",
        "The week page still shows the live average and the live task total from the days themselves. The flag controls filing, not the sum. Turn the flag back on and run the queue when you want the stored file to catch up.",
        "The seeded install leaves weekEnabled on, so Nora Keene's seven days are already filed at 8.4 with their task total and the share sentence.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Helen Cho",
        role: "Weekday carer",
        quote:
          "I log the score and the count after the house is quiet. On Monday I can see the average and the task total without reconstructing the week from memory.",
        sortOrder: 1,
      },
      {
        name: "Patrick Ellis",
        role: "Spouse and carer",
        quote:
          "The share sentence is plain. When it appears, I send the week to my brother. The desk does not tell us what the week means medically.",
        sortOrder: 2,
      },
      {
        name: "Ruth Adeyemi",
        role: "Household admin",
        quote:
          "Staff can run the week job. They cannot delete my account or change who holds which role. That split is why the desk can sit on a shared machine.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Table",
        price: "£0",
        period: "on this machine",
        description: "A single caregiver desk for someone logging their own days.",
        features: "Score from 1 to 10 and a task count\nOwn week file when LOAD_WEEK runs\nCSV of your own days\nDark and light paper",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Household",
        price: "£18",
        period: "per month, local install",
        description: "A shared desk with a staff seat that can review days and run LOAD_WEEK.",
        features: "Staff seat without role edits or account deletion\nWeek files for every person\nAdmin button for the job queue\nIn-app notices when a week is filed",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Circle",
        price: "£42",
        period: "per month, local install",
        description: "The full install: roles, audit, journal, and the weekEnabled flag.",
        features: "Private SQLite file on your machine\nAudit log and role matrix\nweekEnabled flag\nJournal and media register\nNo payment captured in the app",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Load scale",
        path: "/brand/load-scale.svg",
        mime: "image/svg+xml",
        note: "Ten ticks. The rust ticks mark 8, 9, and 10, where a week average starts to carry the share sentence.",
      },
      {
        name: "Wordmark",
        path: "/brand/wordmark.svg",
        mime: "image/svg+xml",
        note: "Load Line set in a serif with a rust underline.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Patrick Ellis",
      email: "patrick.ellis@grayharbor.test",
      subject: "Does 8.4 mean something is wrong?",
      message:
        "The demonstration week files 8.4 and a task total. I want to confirm that number is only the average of the scores I would enter, and that the share sentence is not a diagnosis.",
      userId: null,
    },
  });

  await writeSeedAudit(admin.id, monday, taskTotal);
  console.log(
    `Load Line seed complete. Average ${average.toFixed(1)}. Task total ${taskTotal}. Share sentence filed. weekEnabled=true.`,
  );
}

async function writeSeedAudit(actorId: string, monday: Date, taskTotal: number) {
  await prisma.auditLog.create({
    data: {
      actorId,
      action: "seed.complete",
      entity: "WeekFile",
      detail: `Seeded the week of ${isoDate(monday)} for Nora Keene. Average 8.4. Task total ${taskTotal}. ${SHARE_LINE} ${BOUNDARY}`,
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
