import { notFound } from "next/navigation";
import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import type { Query } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <Frame kicker={job.status} title={job.type} lede={`Created ${longDate(job.createdAt)} by ${job.createdBy?.name || "the seed"}.`}>
      <SavedNote query={query} />
      <p>
        <strong>Attempts:</strong> {job.attempts}
      </p>
      <h2>Payload</h2>
      <pre>{job.payload}</pre>
      <h2>Result</h2>
      <p>{job.result || "No result yet."}</p>
      {job.lastError ? <p className="note-bad">{job.lastError}</p> : null}
    </Frame>
  );
}
