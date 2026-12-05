import { Frame } from "@/components/bits";
import { DayForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Log a day" };

export default async function AdminNewDayPage() {
  await requirePermission("days.write.all");
  const people = await activePeople();
  return (
    <Frame kicker="New day" title="Log a day for someone on the desk.">
      <DayForm surface="admin" today={isoDate(new Date())} people={people} showOwner />
    </Frame>
  );
}
