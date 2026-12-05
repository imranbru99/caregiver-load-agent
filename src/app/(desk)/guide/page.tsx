import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { SHARE_LINE } from "@/lib/load";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <Frame kicker="Guide" title="How to keep the line honest.">
      <div className="prose">
        <p>Pick a calendar day that has already happened, or today. The desk refuses tomorrow.</p>
        <p>Mark a score from 1 to 10 for how heavy the caregiving day felt. Use the same sense of the scale from week to week so the average stays comparable.</p>
        <p>Count the tasks with a unit you can repeat. Enter that count. The note can say what the count included. The job does not read the note.</p>
        <p>Choose the shift that best fits when the work sat: dawn, day, evening, night, or split.</p>
        <p>Save. The desk queues LOAD_WEEK for the Monday of that week. One pending job is kept per person per week.</p>
        <p>An admin or staff member runs the queue from the admin jobs page. On the machine that holds the database, npm run jobs does the same work.</p>
        <p>
          The file stores the average to one decimal and the task total. If the average is 8 or higher it also stores: {SHARE_LINE}
        </p>
        <p>weekEnabled must be on for that write to happen. When it is off, the audit log records a skip and the stored file is left alone. The week page still shows the live sum.</p>
        <p>CSV export is the copy you can take with you. Notices stay in the app.</p>
        <BoundaryLine />
      </div>
    </Frame>
  );
}
