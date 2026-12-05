import { Frame } from "@/components/bits";
import { dayWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatAverage, longDate } from "@/lib/format";
import { groupByWeek } from "@/lib/groups";
import { requireUser } from "@/server/session";

export const metadata = { title: "Task ledger" };

export default async function LedgerPage() {
  const user = await requireUser();
  const days = await prisma.loadDay.findMany({
    where: dayWhere(user),
    orderBy: { loggedOn: "asc" },
    include: { user: { select: { name: true } } },
  });
  const groups = groupByWeek(days);
  const grand = days.reduce((sum, day) => sum + day.taskCount, 0);
  return (
    <Frame kicker="Ledger" title="Task totals by week." lede={`Visible days add to ${grand} tasks. Each row is a Monday-to-Sunday sum, not a grade.`}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Week of</th>
              <th>Days</th>
              <th>Average</th>
              <th>Task total</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.key}>
                <td>{longDate(group.start)}</td>
                <td>{group.summary.dayCount}</td>
                <td>{formatAverage(group.summary.average)}</td>
                <td>{group.summary.taskTotal}</td>
                <td>{group.summary.share ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!groups.length ? <p className="muted">The ledger fills after the first logged day.</p> : null}
    </Frame>
  );
}
