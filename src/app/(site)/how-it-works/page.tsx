import Link from "next/link";
import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { SHARE_LINE } from "@/lib/load";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <div className="wrap">
      <Frame
        kicker="How it works"
        title="Log the day. File the week."
        lede="The desk does not guess a score. LOAD_WEEK only reads the days you saved."
      >
        <ol className="prose">
          <li>Pick a calendar day that is today or earlier. One line per person per date.</li>
          <li>Choose a load score from 1 to 10. The scale page says what each mark means as a personal log.</li>
          <li>Enter the task count for the unit you keep. The tasks page explains the count.</li>
          <li>Choose a shift and, if you want, a short note about what the count included.</li>
          <li>Saving queues LOAD_WEEK for the Monday of that week. The file is written when the queue runs.</li>
          <li>An admin or a staff member runs the queue with the admin button, or someone on the machine runs npm run jobs.</li>
          <li>The file stores the average to one decimal and the task total. If the average is 8 or higher, it also stores: {SHARE_LINE}</li>
        </ol>
        <p>
          The week page shows the live arithmetic even before the job runs. weekEnabled must be on for the job to write
          the file. <Link href="/scale">Read the scale</Link>.
        </p>
        <BoundaryLine />
      </Frame>
    </div>
  );
}
