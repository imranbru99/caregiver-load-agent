import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { LoadScale } from "@/components/scale";
import { canViewDay } from "@/lib/access";
import { addDays, isoDate, weekSpan } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatAverage, longDate } from "@/lib/format";
import { BOUNDARY, SHARE_LINE, shiftLabel } from "@/lib/load";
import { requireUser } from "@/server/session";

export const metadata = { title: "Week file" };

export default async function WeekFilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const file = await prisma.weekFile.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  if (!file) notFound();
  if (!canViewDay(user, file.userId)) redirect("/forbidden");
  const { start, end } = weekSpan(file.weekStart);
  const days = await prisma.loadDay.findMany({
    where: { userId: file.userId, loggedOn: { gte: start, lt: end } },
    orderBy: { loggedOn: "asc" },
  });
  return (
    <div className="sheet">
      <p className="kicker">{file.user.name}</p>
      <h1 className="title">Week of {longDate(file.weekStart)}</h1>
      <div className="stat-row">
        <div className="card stat">
          <span className="muted">Average</span>
          <b>{formatAverage(file.averageScore)}</b>
        </div>
        <div className="card stat">
          <span className="muted">Task total</span>
          <b>{file.taskTotal}</b>
        </div>
        <div className="card stat">
          <span className="muted">Days</span>
          <b>{file.dayCount}</b>
        </div>
      </div>
      <LoadScale value={Math.round(file.averageScore)} caption={`Filed average ${formatAverage(file.averageScore)} through ${isoDate(addDays(start, 6))}.`} />
      <p>{file.detail}</p>
      {file.share ? <p>{SHARE_LINE}</p> : null}
      <p className="boundary">{BOUNDARY}</p>
      <h2>Days in the file</h2>
      <ul>
        {days.map((day) => (
          <li key={day.id}>
            <Link href={`/days/${day.id}`}>
              {longDate(day.loggedOn)} · {day.score}/10 · {day.taskCount} tasks · {shiftLabel(day.shift)}
            </Link>
          </li>
        ))}
      </ul>
      <p className="no-print">
        <PrintButton />
      </p>
    </div>
  );
}
