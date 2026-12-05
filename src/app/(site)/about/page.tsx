import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap">
      <Frame
        kicker="About"
        title="A kitchen-table log for the person doing the caring."
        lede="Load Line started as a way to keep a week of caregiving visible without turning it into a chart of symptoms."
      >
        <div className="prose">
          <p>
            Nora Keene&apos;s demonstration week is the pattern the desk is built around. Seven days, each with a score
            and a task count. The job files 8.4 and the task total, then adds the share sentence because the average
            cleared 8.
          </p>
          <p>
            The product lives on one machine. Accounts, days, week files, and the journal sit in a SQLite database.
            There is no payment step, no outbound email, and no model writing the numbers for you. You type the score.
            You type the count. The job only adds and rounds.
          </p>
          <p>
            Adele March holds the admin seat. Samir Patel holds the staff seat and can run the queue, edit days, and
            keep the journal. Staff cannot edit roles and cannot delete accounts. That rule is in the server actions,
            not only in the menu.
          </p>
          <p>
            The public journal explains the arithmetic in plain language. The desk is where the days are stored. If you
            want a copy, the CSV export is a file you download yourself.
          </p>
          <BoundaryLine />
        </div>
      </Frame>
    </div>
  );
}
