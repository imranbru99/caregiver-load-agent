import Link from "next/link";
import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { prisma } from "@/lib/db";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap">
      <Frame
        kicker="Pricing"
        title="Published rates for a local install."
        lede="Load Line does not take a card, open a checkout, or start a subscription inside the app. These figures are the rates a household can ask about."
      >
        <div className="plan-grid">
          {plans.map((plan) => (
            <article key={plan.id} className={plan.highlighted ? "plan hot" : "plan"}>
              <h2>{plan.name}</h2>
              <p>
                <strong>{plan.price}</strong>
                <br />
                <span className="muted">{plan.period}</span>
              </p>
              <p>{plan.description}</p>
              <ul>
                {plan.features.split("\n").filter(Boolean).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p>
          <Link className="btn btn-rust" href="/contact">
            Write to the desk
          </Link>
        </p>
        <BoundaryLine />
      </Frame>
    </div>
  );
}
