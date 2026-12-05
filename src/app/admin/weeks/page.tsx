import { Frame } from "@/components/bits";
import { WeekCard } from "@/components/week-card";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Week files" };

export default async function AdminWeeksPage() {
  await requirePermission("days.read.all");
  const files = await prisma.weekFile.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { weekStart: "desc" },
  });
  return (
    <Frame kicker="LOAD_WEEK" title="Filed weeks." lede="Each card is what the job wrote: the average to one decimal, the task total, and the share sentence when the average is 8 or higher.">
      <div className="grid-2">
        {files.map((file) => (
          <WeekCard
            key={file.id}
            id={file.id}
            href={`/admin/weeks/${file.id}`}
            weekStart={file.weekStart}
            averageScore={file.averageScore}
            taskTotal={file.taskTotal}
            dayCount={file.dayCount}
            share={file.share}
            detail={file.detail}
            person={`${file.user.name} · ${file.user.email}`}
          />
        ))}
      </div>
      {!files.length ? <p className="muted">No week file yet. Keep weekEnabled on and run the queue.</p> : null}
    </Frame>
  );
}
