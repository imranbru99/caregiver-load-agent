import { notFound } from "next/navigation";
import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import type { Query } from "@/lib/types";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Role" };

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <Frame kicker="Role" title={role.name} lede={role.description}>
      <SavedNote query={query} />
      {isAdmin(actor) ? (
        <form className="fields" action={saveRole}>
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" required minLength={8} maxLength={400} defaultValue={role.description} />
          </label>
          <fieldset>
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label key={permission.id} className="check">
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
                <span>
                  <strong>{permission.name}</strong> — {permission.description}
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn btn-rust" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <ul>
          {permissions.filter((permission) => held.has(permission.id)).map((permission) => (
            <li key={permission.id}>
              <strong>{permission.name}</strong> — {permission.description}
            </li>
          ))}
        </ul>
      )}
      {!isAdmin(actor) ? <p className="muted">Staff cannot edit roles.</p> : null}
    </Frame>
  );
}
