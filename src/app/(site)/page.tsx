import Link from "next/link";
import { BoundaryLine } from "@/components/disclaimer";
import { LoadScale } from "@/components/scale";
import { prisma } from "@/lib/db";
import { formatAverage, longDate } from "@/lib/format";
import { SHARE_LINE } from "@/lib/load";

export const metadata = { title: "A score and a task count" };

export default async function HomePage() {
  const [file, quotes, plans] = await Promise.all([
    prisma.weekFile.findFirst({
      where: { share: true },
      orderBy: { weekStart: "desc" },
      include: { user: { select: { name: true } } },
    }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="wrap sheet">
      <p className="kicker">Caregiver load desk</p>
      <h1 className="title">Mark the day from 1 to 10, then count the tasks.</h1>
      <p className="lede">
        Load Line is a local log for people who look after someone else. Each day holds a load score and a task count.
        Once a week, the LOAD_WEEK job files the average to one decimal and the total tasks. When that average is 8 or
        higher, the file also carries one sentence: {SHARE_LINE}
      </p>
      <LoadScale value={8} caption="Rust marks the top of the scale. A week average of 8.0 or more files the share sentence." />
      <p className="pager">
        <Link className="btn btn-rust" href="/register">
          Open a desk
        </Link>
        <Link className="btn" href="/how-it-works">
          See the week job
        </Link>
      </p>

      <section className="card" style={{ marginTop: "1.5rem" }}>
        <p className="kicker">Worked week</p>
        <h2>Nine, eight, ten, seven, eight, nine, eight.</h2>
        <p>
          Those seven scores add to 59. Divided by 7, the raw mean is 8.428…, which rounds to <strong>8.4</strong>. The
          matching task counts — 12, 9, 14, 8, 10, 11, and 6 — add to <strong>70</strong>. Because 8.4 is at least 8, the
          week file includes the share sentence.
        </p>
        {file ? (
          <p>
            The seeded desk already filed this for {file.user.name}: average {formatAverage(file.averageScore)}, task
            total {file.taskTotal}, week of {longDate(file.weekStart)}. {file.share ? SHARE_LINE : ""}
          </p>
        ) : (
          <p>Run the seed and LOAD_WEEK to store that demonstration file.</p>
        )}
      </section>

      <section className="grid-3" style={{ marginTop: "1.2rem" }}>
        <article className="card">
          <h2>One day, two numbers</h2>
          <p>A score from 1 to 10 for how heavy the caregiving day felt, and a count of the tasks you chose to count.</p>
        </article>
        <article className="card">
          <h2>One file for the week</h2>
          <p>LOAD_WEEK writes the average to one decimal and the task total. It does not invent a story about causes.</p>
        </article>
        <article className="card">
          <h2>A sentence, not a plan</h2>
          <p>{SHARE_LINE} That line is filed only when the average reaches 8. It is not a diagnosis.</p>
        </article>
      </section>

      <section style={{ marginTop: "1.6rem" }}>
        <h2 className="title" style={{ fontSize: "2rem" }}>
          From the households
        </h2>
        <div className="grid-3">
          {quotes.map((quote) => (
            <blockquote className="quote" key={quote.id}>
              <q>{quote.quote}</q>
              <p>
                <strong>{quote.name}</strong>
                <br />
                <span className="muted">{quote.role}</span>
              </p>
            </blockquote>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "1.6rem" }}>
        <h2 className="title" style={{ fontSize: "2rem" }}>
          Local install rates
        </h2>
        <div className="plan-grid">
          {plans.map((plan) => (
            <article key={plan.id} className={plan.highlighted ? "plan hot" : "plan"}>
              <h3>{plan.name}</h3>
              <p>
                <strong>{plan.price}</strong> <span className="muted">{plan.period}</span>
              </p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/pricing">Read the rates</Link>. Load Line does not take payment in the app.
        </p>
      </section>
      <BoundaryLine />
    </div>
  );
}
