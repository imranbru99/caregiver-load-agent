import Link from "next/link";
import { Frame } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { processJobs } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const user = await requireDesk();
  const [people, days, files, jobs, messages] = await Promise.all([
    prisma.user.count(),
    prisma.loadDay.count(),
    prisma.weekFile.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
  ]);
  return (
    <Frame
      kicker="Admin"
      title="The install at a glance."
      lede={`Signed in as ${user.name}. Staff can run LOAD_WEEK and edit days. Staff cannot edit roles or delete accounts.`}
    >
      <div className="stat-row">
        <div className="card stat">
          <span className="muted">People</span>
          <b>{people}</b>
        </div>
        <div className="card stat">
          <span className="muted">Days</span>
          <b>{days}</b>
        </div>
        <div className="card stat">
          <span className="muted">Week files</span>
          <b>{files}</b>
        </div>
        <div className="card stat">
          <span className="muted">Pending jobs</span>
          <b>{jobs}</b>
        </div>
      </div>
      <p>{messages} contact message{messages === 1 ? "" : "s"} waiting.</p>
      <form action={processJobs}>
        <button className="btn btn-rust" type="submit">
          Run due jobs
        </button>
      </form>
      <p className="pager">
        <Link href="/admin/jobs">Job queue</Link>
        <Link href="/admin/weeks">Week files</Link>
        <Link href="/admin/settings">weekEnabled</Link>
      </p>
      {isAdmin(user) ? <p className="muted">You can edit roles and delete accounts.</p> : <p className="muted">Your seat cannot edit roles or delete accounts.</p>}
    </Frame>
  );
}
