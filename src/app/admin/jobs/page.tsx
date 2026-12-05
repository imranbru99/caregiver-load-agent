import Link from "next/link";
import { Frame, SavedNote } from "@/components/bits";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import type { Query } from "@/lib/types";
import { enqueueWeek, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { name: true } } } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <Frame kicker="LOAD_WEEK" title="Queue and run the week job." lede="The button processes due jobs. npm run jobs does the same thing from the project folder.">
      <SavedNote query={query} noun="Queue updated." />
      <form action={processJobs}>
        <button className="btn btn-rust" type="submit">
          Run due jobs
        </button>
      </form>
      <form className="fields" action={enqueueWeek} style={{ marginTop: "1rem" }}>
        <label>
          Person
          <select name="userId" required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Any day in the week
          <input name="weekOf" type="date" required defaultValue={isoDate(new Date())} />
        </label>
        <button className="btn" type="submit">
          Queue LOAD_WEEK
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{longDate(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "System"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}
