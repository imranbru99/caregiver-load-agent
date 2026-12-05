import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { LoadScale } from "@/components/scale";

export const metadata = { title: "The 1 to 10 scale" };

const marks = [
  [1, "The day was light. The list was short and finished without strain."],
  [2, "A small set of tasks, still well inside the usual rhythm."],
  [3, "Steady. You noticed the work and it stayed manageable."],
  [4, "A full ordinary stretch. Nothing about the day sat at the edge."],
  [5, "The middle of the scale. A complete caregiving day."],
  [6, "Busier than usual. The evening felt short."],
  [7, "Heavy. Several tasks stacked and the day asked for more than it often does."],
  [8, "Near the top. Weeks that average 8 or higher include the share sentence."],
  [9, "Very heavy. The list ran long and the score sits near the ceiling."],
  [10, "The heaviest mark on this desk. The whole day felt at the limit of what you could carry."],
];

export default function ScalePage() {
  return (
    <div className="wrap">
      <Frame
        kicker="Scale"
        title="One to ten, as a personal mark."
        lede="The number is how heavy the caregiving day felt to the person logging it. It is not a clinical instrument."
      >
        <LoadScale value={8} caption="Marks 8, 9, and 10 wear the rust underline. A single day at 8 does not file the share sentence. The week average does." />
        <div className="grid-2">
          {marks.map(([score, text]) => (
            <article key={score} className="card">
              <span className={Number(score) >= 8 ? "score heavy" : "score"}>{score}</span>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <BoundaryLine />
      </Frame>
    </div>
  );
}
