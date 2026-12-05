import Link from "next/link";
import { formatAverage, longDate } from "@/lib/format";
import { SHARE_LINE } from "@/lib/load";

export function WeekCard({
  id,
  href,
  weekStart,
  averageScore,
  taskTotal,
  dayCount,
  share,
  detail,
  person,
}: {
  id?: string;
  href: string;
  weekStart: Date;
  averageScore: number;
  taskTotal: number;
  dayCount: number;
  share: boolean;
  detail?: string;
  person?: string;
}) {
  return (
    <article className="card">
      <p className="kicker">{person || "Week file"}</p>
      <h2>
        <Link href={href}>{longDate(weekStart)}</Link>
      </h2>
      <div className="stat-row">
        <div className="stat">
          <span className="muted">Average</span>
          <b>{formatAverage(averageScore)}</b>
        </div>
        <div className="stat">
          <span className="muted">Tasks</span>
          <b>{taskTotal}</b>
        </div>
        <div className="stat">
          <span className="muted">Days</span>
          <b>{dayCount}</b>
        </div>
      </div>
      {share ? <p>{SHARE_LINE}</p> : <p className="muted">This average stays under 8, so the share sentence is not filed.</p>}
      {detail ? <p className="muted">{detail}</p> : null}
      {id ? <p className="muted">File {id}</p> : null}
    </article>
  );
}
