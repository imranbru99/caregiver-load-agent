import Link from "next/link";
import { Frame } from "@/components/bits";
import { WeekCard } from "@/components/week-card";
import { dayWhere, weekWhere } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { groupByWeek } from "@/lib/groups";
import { weekEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Weeks" };

export default async function WeeksPage() {
  const user = await requireUser();
  const enabled = await weekEnabled();
  const days = await prisma.loadDay.findMany({
    where: dayWhere(user),
    orderBy: { loggedOn: "asc" },
    include: { user: { select: { id: true, name: true } } },
  });
  const files = await prisma.weekFile.findMany({
    where: weekWhere(user),
    include: { user: { select: { name: true } } },
    orderBy: { weekStart: "desc" },
  });
  const groups = groupByWeek(days);
  return (
    <Frame
      kicker="Weeks"
      title="Live arithmetic and filed weeks."
      lede={
        enabled
          ? "weekEnabled is on. LOAD_WEEK will file this count when the job runs."
          : "weekEnabled is off. This page still shows the average and the task total. The job will not write or remove a file."
      }
    >
      <h2>From the days</h2>
      <div className="grid-2">
        {groups.map((group) => (
          <WeekCard
            key={group.key}
            href="/weeks"
            weekStart={group.start}
            averageScore={group.summary.average}
            taskTotal={group.summary.taskTotal}
            dayCount={group.summary.dayCount}
            share={group.summary.share}
            person={(group.days[0] as { user?: { name: string } }).user?.name || "Live week"}
          />
        ))}
      </div>
      {!groups.length ? <p className="muted">No days to group yet.</p> : null}
      <h2>Filed by LOAD_WEEK</h2>
      <div className="grid-2">
        {files.map((file) => (
          <WeekCard
            key={file.id}
            id={file.id}
            href={`/weeks/${file.id}`}
            weekStart={file.weekStart}
            averageScore={file.averageScore}
            taskTotal={file.taskTotal}
            dayCount={file.dayCount}
            share={file.share}
            detail={file.detail}
            person={file.user.name}
          />
        ))}
      </div>
      {!files.length ? <p className="muted">No week file yet. Queue LOAD_WEEK and run the jobs.</p> : null}
      <p className="muted">Live groups use every visible day. A filed row uses the Monday key {files[0] ? isoDate(files[0].weekStart) : "from the job"}.</p>
      <p>
        <Link href="/guide">How filing works</Link>
      </p>
    </Frame>
  );
}
