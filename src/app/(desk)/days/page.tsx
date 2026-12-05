import Link from "next/link";
import { Frame, SavedNote } from "@/components/bits";
import { DayTable } from "@/components/day-table";
import { dayWhere, readFilters } from "@/lib/access";
import { prisma } from "@/lib/db";
import { SHIFTS } from "@/lib/load";
import type { Query } from "@/lib/types";
import { requireUser } from "@/server/session";

export const metadata = { title: "Days" };

export default async function DaysPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireUser();
  const filters = readFilters(query);
  const rows = await prisma.loadDay.findMany({
    where: dayWhere(user, filters),
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
  });
  return (
    <Frame kicker="Days" title="Every logged day." lede="Filter by score, shift, or a word in the note. Heavy keeps scores of 8 and above.">
      <SavedNote query={query} />
      <form className="filters" method="get">
        <label>
          Search
          <input name="q" defaultValue={filters.q} />
        </label>
        <label>
          Minimum score
          <select name="minScore" defaultValue={filters.minScore ? String(filters.minScore) : ""}>
            <option value="">Any</option>
            {Array.from({ length: 10 }, (_, index) => index + 1).map((n) => (
              <option key={n} value={n}>
                {n}+
              </option>
            ))}
          </select>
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
          Heavy days
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-rust" href="/days/new">
          Log a day
        </Link>
      </form>
      <DayTable rows={rows} base="/days" />
    </Frame>
  );
}
