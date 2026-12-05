import { Frame } from "@/components/bits";
import { DayTable } from "@/components/day-table";
import { WeekCard } from "@/components/week-card";
import { dayWhere, weekWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Heavy days" };

export default async function HeavyPage() {
  const user = await requireUser();
  const rows = await prisma.loadDay.findMany({
    where: { ...dayWhere(user), score: { gte: 8 } },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ score: "desc" }, { loggedOn: "desc" }],
  });
  const files = await prisma.weekFile.findMany({
    where: { ...weekWhere(user), share: true },
    include: { user: { select: { name: true } } },
    orderBy: { weekStart: "desc" },
  });
  return (
    <Frame
      kicker="Heavy"
      title="Days at 8 or above, and weeks that asked to be shared."
      lede="A single heavy day is a list. The share sentence appears only on a week file whose average is 8 or higher."
    >
      <h2>Week files</h2>
      <div className="grid-2">
        {files.map((file) => (
          <WeekCard
            key={file.id}
            href={`/weeks/${file.id}`}
            weekStart={file.weekStart}
            averageScore={file.averageScore}
            taskTotal={file.taskTotal}
            dayCount={file.dayCount}
            share={file.share}
            person={file.user.name}
            detail={file.detail}
          />
        ))}
      </div>
      {!files.length ? <p className="muted">No filed week has an average of 8 or higher.</p> : null}
      <h2>Days</h2>
      <DayTable rows={rows} base="/days" />
    </Frame>
  );
}
