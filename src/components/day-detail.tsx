import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { LoadScale } from "@/components/scale";
import { PrintButton } from "@/components/print-button";
import { canEditDay, canViewDay } from "@/lib/access";
import { isoDate, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import { BOUNDARY, isHeavyDay, shiftLabel } from "@/lib/load";
import type { Query } from "@/lib/types";
import { deleteDay } from "@/server/day-actions";
import { requireUser } from "@/server/session";

export async function DayDetail({
  id,
  surface,
  query,
}: {
  id: string;
  surface: "desk" | "admin";
  query: Query;
}) {
  const user = await requireUser();
  const day = await prisma.loadDay.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } } },
  });
  if (!day) notFound();
  if (!canViewDay(user, day.userId)) redirect("/forbidden");
  const base = surface === "admin" ? "/admin/days" : "/days";
  const monday = isoDate(weekStartOf(day.loggedOn));
  return (
    <div className="sheet">
      <p className="kicker">{shiftLabel(day.shift)} shift</p>
      <h1 className="title">{longDate(day.loggedOn)}</h1>
      <SavedNote query={query} />
      <div className="stat-row">
        <div className="card stat">
          <span className="muted">Load</span>
          <b className={isHeavyDay(day.score) ? "score heavy" : undefined}>{day.score}</b>
        </div>
        <div className="card stat">
          <span className="muted">Tasks</span>
          <b>{day.taskCount}</b>
        </div>
        <div className="card stat">
          <span className="muted">Person</span>
          <b style={{ fontSize: "1.2rem" }}>{day.user.name}</b>
        </div>
        <div className="card stat">
          <span className="muted">Week of</span>
          <b style={{ fontSize: "1.2rem" }}>{monday}</b>
        </div>
      </div>
      <LoadScale value={day.score} />
      {day.note ? <p>{day.note}</p> : <p className="muted">No note on this day.</p>}
      <p className="muted">{day.user.email}</p>
      <p className="boundary">{BOUNDARY}</p>
      <p className="pager no-print">
        <Link className="btn" href={base}>
          All days
        </Link>
        {canEditDay(user, day.userId) ? (
          <Link className="btn btn-rust" href={`${base}/${day.id}/edit`}>
            Edit
          </Link>
        ) : null}
        <PrintButton label="Print this day" />
      </p>
      {canEditDay(user, day.userId) ? (
        <form action={deleteDay} className="no-print">
          <input type="hidden" name="id" value={day.id} />
          <input type="hidden" name="surface" value={surface} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Confirm removal. LOAD_WEEK will be queued for this week.
          </label>
          <button className="btn" type="submit">
            Remove day
          </button>
        </form>
      ) : null}
    </div>
  );
}
