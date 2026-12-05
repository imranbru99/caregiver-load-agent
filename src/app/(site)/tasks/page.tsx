import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";

export const metadata = { title: "Task counts" };

export default function TasksPage() {
  return (
    <div className="wrap">
      <Frame
        kicker="Tasks"
        title="A count you define, then keep."
        lede="The task total is the daily counts added together. Load Line does not decide which errands qualify."
      >
        <div className="prose">
          <p>
            A task is one caregiving block you choose to count: a meal prepared, a ride, a wash, a form filled, a sitting
            hour. Pick a unit you can repeat. The desk stores the number and, at the end of the week, adds the numbers.
          </p>
          <p>
            The demonstration week counts 12, 9, 14, 8, 10, 11, and 6. The filed task total is 70. That 70 is not a
            grade. A quieter week with a smaller total is still a complete file.
          </p>
          <p>
            The count can be zero on a day you still want a score for. It cannot be negative, and it stops at 60 so a
            typo does not dominate the week. If your unit would pass 60, split the note and say how you counted.
          </p>
          <p>
            Notes are the place to say what the count included. The job does not read the note. It reads the score and
            the count only.
          </p>
          <BoundaryLine />
        </div>
      </Frame>
    </div>
  );
}
