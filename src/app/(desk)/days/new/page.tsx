import { Frame } from "@/components/bits";
import { DayForm } from "@/components/forms";
import { activePeople, canWriteAll, canWriteDays } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/session";

export const metadata = { title: "Log a day" };

export default async function NewDayPage() {
  const user = await requireUser();
  if (!canWriteDays(user)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [{ id: user.id, name: user.name, email: user.email }];
  return (
    <Frame kicker="New day" title="Log a load score and a task count." lede="One line per person per date. Saving queues LOAD_WEEK for that Monday.">
      <DayForm surface="desk" today={isoDate(new Date())} people={people} showOwner={canWriteAll(user)} />
    </Frame>
  );
}
