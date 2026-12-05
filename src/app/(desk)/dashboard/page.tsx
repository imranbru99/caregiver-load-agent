import Link from "next/link";
import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { LoadScale } from "@/components/scale";
import { WeekCard } from "@/components/week-card";
import { dayWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatAverage, longDate } from "@/lib/format";
import { groupByWeek } from "@/lib/groups";
import { SHARE_LINE } from "@/lib/load";
import { weekEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function DashboardPage() {
  const user = await requireUser();
  const enabled = await weekEnabled();
  const days = await prisma.loadDay.findMany({
    where: dayWhere(user),
    orderBy: { loggedOn: "desc" },
    include: { user: { select: { name: true, email: true } } },
    take: 7,
  });
  const allForWeeks = await prisma.loadDay.findMany({
    where: dayWhere(user),
    orderBy: { loggedOn: "asc" },
  });
  const latest = groupByWeek(allForWeeks)[0];
  const filed = latest
    ? await prisma.weekFile.findUnique({
        where: { userId_weekStart: { userId: latest.userId, weekStart: latest.start } },
      })
    : null;
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });

  return (
    <Frame kicker={user.role} title={`Hello, ${user.name.split(" ")[0]}.`} lede="A day is a score and a task count. A week file is the average and the total.">
      <p className="muted">
        {enabled
          ? "weekEnabled is on. LOAD_WEEK will file a week when the queue runs."
          : "weekEnabled is off. The live numbers below still calculate. The job will not write or remove a file."}
        {unread ? ` ${unread} unread notice${unread === 1 ? "" : "s"}.` : ""}
      </p>
      {latest ? (
        <WeekCard
          href="/weeks"
          weekStart={latest.start}
          averageScore={latest.summary.average}
          taskTotal={latest.summary.taskTotal}
          dayCount={latest.summary.dayCount}
          share={latest.summary.share}
          person="Live week"
          detail={
            filed
              ? `Filed average ${formatAverage(filed.averageScore)}, task total ${filed.taskTotal}.${filed.share ? ` ${SHARE_LINE}` : ""}`
              : "Not filed yet. Run LOAD_WEEK to store this count."
          }
        />
      ) : (
        <p>
          No days yet. <Link href="/days/new">Log the first one</Link>.
        </p>
      )}
      <LoadScale value={latest ? Math.round(latest.summary.average) : undefined} caption="The scale shows the live average rounded to a whole mark. The file keeps one decimal." />
      <h2>Recent days</h2>
      <ul>
        {days.map((day) => (
          <li key={day.id}>
            <Link href={`/days/${day.id}`}>
              {longDate(day.loggedOn)} · {day.score}/10 · {day.taskCount} tasks
            </Link>
            {day.userId !== user.id ? ` · ${day.user.name}` : ""}
          </li>
        ))}
      </ul>
      <p className="pager">
        <Link className="btn btn-rust" href="/days/new">
          Log a day
        </Link>
        <Link className="btn" href="/weeks">
          Week files
        </Link>
      </p>
      <BoundaryLine />
    </Frame>
  );
}
