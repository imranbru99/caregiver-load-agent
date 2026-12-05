import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";

export const metadata = { title: "Features" };

const features = [
  ["1–10 load score", "A whole number for how heavy the caregiving day felt to the person who logged it."],
  ["Task count", "A whole number from 0 to 60. The week file adds these into a total. It does not rank the tasks."],
  ["Shift", "Dawn, day, evening, night, or split, so a later reading can see when the work sat."],
  ["LOAD_WEEK", "Files the average to one decimal and the task total for Monday through Sunday."],
  ["Share sentence", "Filed only when the average is 8.0 or higher. The wording is fixed."],
  ["weekEnabled", "When the flag is off, the job skips. It does not write or remove a week file."],
  ["Roles", "Admin, staff, and member. Staff cannot edit roles or delete users."],
  ["CSV", "A daily log and a week-file download. Your own rows, or every desk if your role allows it."],
  ["Notices", "An in-app note when a filed week changes. Nothing is emailed."],
  ["Journal", "Essays on the average, the task total, and the share sentence."],
  ["Theme", "Warm gray paper or charcoal, with the rust underline kept in both."],
  ["Audit", "Sign-ins, edits, job runs, and the weekEnabled change are written to the log."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap">
      <Frame kicker="Features" title="What the desk actually stores." lede="Each feature is a field, a file, or a permission. None of them interprets a person.">
        <div className="grid-2">
          {features.map(([title, body]) => (
            <article key={title} className="card">
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <BoundaryLine />
      </Frame>
    </div>
  );
}
