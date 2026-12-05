import { Frame } from "@/components/bits";
import { SHARE_LINE } from "@/lib/load";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap">
      <Frame kicker="Disclaimer" title="A log, not a clinical service.">
        <div className="prose">
          <p>
            Load Line is not therapy and not a diagnosis. A load score records how heavy a caregiving day felt to the
            person who logged it. A task count is how many caregiving tasks that person counted. The week file is an
            average to one decimal and a total. It does not name a condition, and it does not tell anyone which care to
            give.
          </p>
          <p>
            When the average is 8 or higher, the file adds this sentence and nothing beyond it: {SHARE_LINE}
          </p>
          <p>Emergencies use local emergency services.</p>
        </div>
      </Frame>
    </div>
  );
}
