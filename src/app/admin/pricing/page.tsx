import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import type { Query } from "@/lib/types";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Pricing admin" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <Frame kicker="Pricing" title="Rates shown on the public page." lede="These figures are copy. The app does not take payment.">
      <SavedNote query={query} />
      {plans.map((plan) => (
        <form key={plan.id} className="fields card" action={savePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <label>
            Name
            <input name="name" defaultValue={plan.name} required />
          </label>
          <label>
            Price
            <input name="price" defaultValue={plan.price} required />
          </label>
          <label>
            Period
            <input name="period" defaultValue={plan.period} />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={plan.description} required />
          </label>
          <label>
            Features, one per line
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            Highlighted
          </label>
          <button className="btn btn-rust" type="submit">
            Save plan
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`${plan.id}-delete`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn" type="submit">
            Remove {plan.name}
          </button>
        </form>
      ))}
      <h2>Add a plan</h2>
      <form className="fields" action={savePlan}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required />
        </label>
        <label>
          Period
          <input name="period" defaultValue="local install" />
        </label>
        <label>
          Description
          <textarea name="description" required />
        </label>
        <label>
          Features, one per line
          <textarea name="features" />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
        </label>
        <button className="btn btn-rust" type="submit">
          Add plan
        </button>
      </form>
    </Frame>
  );
}
