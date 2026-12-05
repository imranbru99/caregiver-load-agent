import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";

export const metadata = { title: "Boundaries" };

export default function BoundariesPage() {
  return (
    <div className="wrap">
      <Frame kicker="Boundaries" title="What the desk will not do.">
        <div className="prose">
          <p>It will not diagnose, prescribe, or write a care plan. The only sentence it adds on a heavy week is the share sentence, and that sentence is fixed.</p>
          <p>It will not send email, take a payment, upload a file, or call a live model. Media paths are records of files that already sit in the project.</p>
          <p>It will not let staff edit roles or delete users. Those two server actions check for an admin and refuse everyone else.</p>
          <p>It will not treat a missing day as a zero. The average uses the days that were logged. The file states the count.</p>
          <p>It will not file a week while weekEnabled is off, and it will not delete the previous file in that case either.</p>
          <BoundaryLine />
        </div>
      </Frame>
    </div>
  );
}
