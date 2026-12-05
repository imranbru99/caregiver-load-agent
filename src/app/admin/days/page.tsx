import Link from "next/link";
import { Frame, SavedNote } from "@/components/bits";
import { DayTable } from "@/components/day-table";
import { readFilters } from "@/lib/access";
import { prisma } from "@/lib/db";
import { SHIFTS } from "@/lib/load";
import type { Query } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All days" };

export default async function AdminDaysPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("days.read.all");
  const query = await searchParams;
  const filters = readFilters(query);
  const rows = await prisma.loadDay.findMany({
    where: {
      ...(filters.heavy ? { score: { gte: Math.max(filters.minScore ?? 8, 8) } } : filters.minScore ? { score: { gte: filters.minScore } } : {}),
      ...(filters.shift ? { shift: filters.shift } : {}),
      ...(filters.q
        ? { OR: [{ note: { contains: filters.q } }, { user: { name: { contains: filters.q } } }, { user: { email: { contains: filters.q } } }] }
        : {}),
    },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }],
  });
  return (
    <Frame kicker="Days" title="Every load line on the install.">
      <SavedNote query={query} />
      <form className="filters" method="get">
        <label>
          Search
          <input name="q" defaultValue={filters.q} />
        </label>
        <label>
          Shift
          <select name="shift" defaultValue={filters.shift}>
            <option value="">Any</option>
            {SHIFTS.map((shift) => (
              <option key={shift.key} value={shift.key}>
                {shift.label}
              </option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" name="heavy" value="1" defaultChecked={filters.heavy} />
          Heavy
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-rust" href="/admin/days/new">
          Log a day
        </Link>
      </form>
      <DayTable rows={rows} base="/admin/days" />
    </Frame>
  );
}
