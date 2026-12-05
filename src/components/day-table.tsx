import Link from "next/link";
import { isoDate } from "@/lib/dates";
import { longDate } from "@/lib/format";
import { isHeavyDay, shiftLabel } from "@/lib/load";

export type DayRow = {
  id: string;
  loggedOn: Date;
  score: number;
  taskCount: number;
  shift: string;
  note: string;
  user: { name: string; email: string };
};

export function DayTable({ rows, base }: { rows: DayRow[]; base: string }) {
  if (!rows.length) return <p className="muted">No days match this view.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Person</th>
            <th>Score</th>
            <th>Tasks</th>
            <th>Shift</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{longDate(row.loggedOn)}</Link>
                <div className="muted">{isoDate(row.loggedOn)}</div>
              </td>
              <td>
                {row.user.name}
                <div className="muted">{row.user.email}</div>
              </td>
              <td>
                <span className={isHeavyDay(row.score) ? "score heavy" : "score"}>{row.score}</span>
              </td>
              <td>{row.taskCount}</td>
              <td>{shiftLabel(row.shift)}</td>
              <td>{row.note.slice(0, 90)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
