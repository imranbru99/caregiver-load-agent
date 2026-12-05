import { notFound, redirect } from "next/navigation";
import { Frame } from "@/components/bits";
import { DayForm } from "@/components/forms";
import { activePeople, canEditDay, canWriteAll } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit day" };

export default async function EditDayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const day = await prisma.loadDay.findUnique({ where: { id } });
  if (!day) notFound();
  if (!canEditDay(user, day.userId)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [{ id: user.id, name: user.name, email: user.email }];
  return (
    <Frame kicker="Edit" title="Update this load line.">
      <DayForm
        surface="desk"
        today={isoDate(new Date())}
        people={people}
        showOwner={canWriteAll(user)}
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
