import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { prisma } from "@/lib/db";
import { formatAverage, longDate } from "@/lib/format";
import { SHARE_LINE } from "@/lib/load";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Week file" };

export default async function AdminWeekPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("days.read.all");
  const { id } = await params;
  const file = await prisma.weekFile.findUnique({
    where: { id },
    include: { user: true },
  });
  if (!file) notFound();
  return (
    <div className="sheet">
      <p className="kicker">{file.user.email}</p>
      <h1 className="title">
        {file.user.name} · {longDate(file.weekStart)}
      </h1>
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
      <p>{file.detail}</p>
      {file.share ? <p>{SHARE_LINE}</p> : <p className="muted">The share sentence was not filed for this average.</p>}
      <p className="pager no-print">
        <Link className="btn" href="/admin/weeks">
          All files
        </Link>
        <Link className="btn" href={`/weeks/${file.id}`}>
          Open on the desk
        </Link>
        <PrintButton />
      </p>
    </div>
  );
}
