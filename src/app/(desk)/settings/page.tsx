import Link from "next/link";
import { Frame } from "@/components/bits";
import { weekEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { isDeskRole } from "@/lib/permissions";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const [enabled, brand] = await Promise.all([weekEnabled(), publicBrand()]);
  return (
    <Frame kicker="Settings" title="How this install is set." lede={`${brand.deskName} for ${brand.companyName}. Your personal notice preference lives on the profile.`}>
      <article className="card">
        <h2>weekEnabled</h2>
        <p>{enabled ? "On. LOAD_WEEK may write, update, or clear a week file." : "Off. LOAD_WEEK records a skip and leaves stored files untouched."}</p>
        <p className="muted">The flag is changed from the admin settings page by someone with settings access.</p>
      </article>
      <p className="pager">
        <Link className="btn" href="/profile">
          Profile
        </Link>
        <Link className="btn" href="/export">
          CSV
        </Link>
        {isDeskRole(user.role) ? (
          <Link className="btn btn-rust" href="/admin/settings">
            Admin settings
          </Link>
        ) : null}
      </p>
    </Frame>
  );
}
