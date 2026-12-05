import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import type { Query } from "@/lib/types";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Install settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <Frame kicker="Settings" title="Name, mail, and weekEnabled." lede="When the flag is off, LOAD_WEEK records a skip and does not write or remove a week file.">
      <SavedNote query={query} />
      <form className="fields" action={saveSettings}>
        <label>
          Company name
          <input name="companyName" defaultValue={map.get("companyName") || "Load Line"} required />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") || "hello@loadline.test"} required />
        </label>
        <label>
          Desk name
          <input name="deskName" defaultValue={map.get("deskName") || "Care desk"} required />
        </label>
        <label className="check">
          <input type="checkbox" name="weekEnabled" defaultChecked={(map.get("weekEnabled") ?? "true") === "true"} />
          weekEnabled — LOAD_WEEK may write week files
        </label>
        <button className="btn btn-rust" type="submit">
          Save settings
        </button>
      </form>
    </Frame>
  );
}
