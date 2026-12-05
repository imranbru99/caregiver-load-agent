import Link from "next/link";
import { Frame } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.days") || can(user, "days.read.all");
  return (
    <Frame
      kicker="CSV"
      title="Download the days and the week files."
      lede="The daily file lists scores, task counts, and shifts. The week file lists the average, the task total, and the share sentence when it was filed."
    >
      <div className="grid-2">
        <article className="card">
          <h2>Your days</h2>
          <p>Date, score, task count, shift, note, and the Monday of that week.</p>
          <a className="btn btn-rust" href="/api/days/export">
            Download your days
          </a>
        </article>
        <article className="card">
          <h2>Your week files</h2>
          <p>Average to one decimal, task total, day count, and the share sentence column.</p>
          <a className="btn btn-rust" href="/api/weeks/export">
            Download your weeks
          </a>
        </article>
        {all ? (
          <>
            <article className="card">
              <h2>Every desk</h2>
              <p>The same daily columns for every person you are allowed to read.</p>
              <a className="btn" href="/api/days/export?scope=all">
                Download every day
              </a>
            </article>
            <article className="card">
              <h2>Every week file</h2>
              <p>Filed weeks across the install, including Nora Keene&apos;s 8.4 demonstration week.</p>
              <a className="btn" href="/api/weeks/export?scope=all">
                Download every week
              </a>
            </article>
          </>
        ) : null}
      </div>
      <p className="muted">
        Spreadsheet cells that start with a formula mark are prefixed so they stay text. <Link href="/guide">Read the guide</Link>.
      </p>
    </Frame>
  );
}
