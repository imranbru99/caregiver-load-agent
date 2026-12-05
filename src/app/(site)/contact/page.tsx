import { Frame, SavedNote } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";
import type { Query } from "@/lib/types";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [query, user, brand] = await Promise.all([searchParams, getSessionUser(), publicBrand()]);
  const saved = query.saved === "1";
  return (
    <div className="wrap">
      <Frame
        kicker="Contact"
        title="Write to the desk."
        lede="The form stores a message in the local database. Load Line does not send email."
      >
        <SavedNote query={query} noun="Message stored. An admin can read it on the desk." />
        {saved ? null : <ContactForm name={user?.name || ""} email={user?.email || ""} />}
        <div className="card" style={{ marginTop: "1.2rem" }}>
          <p>
            Product desk: <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
          </p>
          <p>
            Maintainer: Imran Ahmed
            <br />
            Email: <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
            <br />
            GitHub: <a href="https://github.com/imranbru99">https://github.com/imranbru99</a>
          </p>
        </div>
      </Frame>
    </div>
  );
}
