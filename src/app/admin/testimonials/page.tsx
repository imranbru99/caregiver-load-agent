import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import type { Query } from "@/lib/types";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <Frame kicker="Quotes" title="Household lines on the home page.">
      <SavedNote query={query} />
      {quotes.map((quote) => (
        <form key={quote.id} className="fields card" action={saveTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <label>
            Name
            <input name="name" defaultValue={quote.name} required />
          </label>
          <label>
            Role
            <input name="role" defaultValue={quote.role} required />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={quote.quote} required />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={quote.published} />
            Published
          </label>
          <button className="btn btn-rust" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`${quote.id}-delete`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn" type="submit">
            Remove {quote.name}
          </button>
        </form>
      ))}
      <h2>Add a quote</h2>
      <form className="fields" action={saveTestimonial}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" required />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <button className="btn btn-rust" type="submit">
          Add quote
        </button>
      </form>
    </Frame>
  );
}
