import { notFound, redirect } from "next/navigation";
import { Frame } from "@/components/bits";
import { DayForm } from "@/components/forms";
import { activePeople, canEditDay } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit day" };

export default async function AdminEditDayPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission("days.write.all");
  const { id } = await params;
  const day = await prisma.loadDay.findUnique({ where: { id } });
  if (!day) notFound();
  if (!canEditDay(actor, day.userId)) redirect("/forbidden");
  const people = await activePeople();
  return (
    <Frame kicker="Edit" title="Update this load line.">
      <DayForm
        surface="admin"
        today={isoDate(new Date())}
        people={people}
        showOwner
        day={{
          id: day.id,
          loggedOn: isoDate(day.loggedOn),
          score: day.score,
          taskCount: day.taskCount,
          shift: day.shift,
          note: day.note,
          userId: day.userId,
        }}
      />
    </Frame>
  );
}
