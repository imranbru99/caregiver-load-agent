import Link from "next/link";
import { Frame } from "@/components/bits";
import { dayWhere } from "@/lib/access";
import { addDays, isoDate, monthStart, parseMonth, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { isHeavyDay } from "@/lib/load";
import type { Query } from "@/lib/types";
import { requireUser } from "@/server/session";

export const metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireUser();
  const anchor = (one(query.month) && parseMonth(one(query.month))) || monthStart(new Date());
  const gridStart = weekStartOf(anchor);
  const cells = Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
  const days = await prisma.loadDay.findMany({
    where: { ...dayWhere(user), loggedOn: { gte: gridStart, lt: addDays(gridStart, 42) } },
  });
  const byDay = new Map(days.map((day) => [isoDate(day.loggedOn) + day.userId, day]));
  const label = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(anchor);
  const prev = new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1);
  const next = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1);
  const heads = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <Frame kicker="Calendar" title={label} lede="Each cell shows a score and a task count when that date has a line.">
      <p className="pager">
        <Link className="btn" href={`/calendar?month=${isoDate(prev).slice(0, 7)}`}>
          Previous
        </Link>
        <Link className="btn" href={`/calendar?month=${isoDate(next).slice(0, 7)}`}>
          Next
        </Link>
      </p>
      <div className="calendar" aria-label={label}>
        {heads.map((head) => (
          <div key={head} className="cal-head">
            {head}
          </div>
        ))}
        {cells.map((date) => {
          const key = isoDate(date);
          const matches = days.filter((day) => isoDate(day.loggedOn) === key);
          const outside = date.getMonth() !== anchor.getMonth();
          const first = matches[0];
          const body = (
            <>
              <strong>{date.getDate()}</strong>
              {matches.map((day) => (
                <span key={day.id}>
                  <em>{day.score}</em> · {day.taskCount}
                  {isHeavyDay(day.score) ? " heavy" : ""}
                </span>
              ))}
            </>
          );
          if (first && matches.length === 1) {
            return (
              <Link key={key} href={`/days/${first.id}`} className={outside ? "cal-cell out" : "cal-cell"}>
                {body}
              </Link>
            );
          }
          return (
            <div key={key + (byDay.size ? "" : "")} className={outside ? "cal-cell out" : "cal-cell"}>
              {body}
            </div>
          );
        })}
      </div>
    </Frame>
  );
}
