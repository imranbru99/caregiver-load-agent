import { writeAudit } from "@/lib/audit";
import { isoDate, parseDay, weekSpan } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { BOUNDARY, SHARE_LINE, summarizeDays, weekDetail } from "@/lib/load";
import { weekEnabled } from "@/lib/settings";

export function parseWeekPayload(payload: string) {
  let parsed: { userId?: string; weekStart?: string };
  try {
    parsed = JSON.parse(payload) as { userId?: string; weekStart?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.userId || typeof parsed.userId !== "string") {
    throw new Error("Job payload is missing userId.");
  }
  const weekStart = parsed.weekStart ? parseDay(parsed.weekStart) : null;
  if (!weekStart) throw new Error("Job payload is missing a weekStart date.");
  if (weekStart.getDay() !== 1) throw new Error("weekStart must be a Monday.");
  return { userId: parsed.userId, weekStart };
}

export async function applyLoadWeek(userId: string, weekStart: Date, actorId: string | null) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("That account is no longer on the desk.");

  const { start, end } = weekSpan(weekStart);
  const when = isoDate(start);

  if (!(await weekEnabled())) {
    const detail = `Skipped the week of ${when} for ${user.email} because weekEnabled is off. No week file was written or removed.`;
    await writeAudit(actorId, "week.skip", "WeekFile", null, detail);
    return detail;
  }

  const days = await prisma.loadDay.findMany({
    where: { userId, loggedOn: { gte: start, lt: end } },
    orderBy: { loggedOn: "asc" },
  });

  const existing = await prisma.weekFile.findUnique({
    where: { userId_weekStart: { userId, weekStart: start } },
  });

  if (!days.length) {
    if (existing) await prisma.weekFile.delete({ where: { id: existing.id } });
    const detail = `LOAD_WEEK for ${user.email} on ${when} removed the week file because the week has no days.`;
    await writeAudit(actorId, "week.clear", "WeekFile", existing?.id ?? null, detail);
    return detail;
  }

  const summary = summarizeDays(days);
  if (!summary) throw new Error("The week had days but no summary could be built.");

  const detail = weekDetail({
    email: user.email,
    weekStart: when,
    average: summary.average,
    dayCount: summary.dayCount,
    taskTotal: summary.taskTotal,
    scoreTotal: summary.scoreTotal,
  });

  const saved = await prisma.weekFile.upsert({
    where: { userId_weekStart: { userId, weekStart: start } },
    create: {
      userId,
      weekStart: start,
      averageScore: summary.average,
      taskTotal: summary.taskTotal,
      dayCount: summary.dayCount,
      share: summary.share,
      detail,
    },
    update: {
      averageScore: summary.average,
      taskTotal: summary.taskTotal,
      dayCount: summary.dayCount,
      share: summary.share,
      detail,
    },
  });

  await writeAudit(actorId, "week.write", "WeekFile", saved.id, detail);

  const changed =
    !existing ||
    existing.taskTotal !== summary.taskTotal ||
    existing.share !== summary.share ||
    existing.dayCount !== summary.dayCount ||
    existing.averageScore.toFixed(1) !== summary.average.toFixed(1);

  if (changed && user.notifyOnWeek && user.active) {
    const share = summary.share ? ` ${SHARE_LINE}` : "";
    await prisma.notification.create({
      data: {
        userId,
        title: "Week file filed",
        body: `Week of ${when}: average ${summary.average.toFixed(1)}, task total ${summary.taskTotal}.${share} ${BOUNDARY}`,
      },
    });
  }

  return detail;
}
