import { notFound } from "next/navigation";
import { Frame, SavedNote } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import type { Query } from "@/lib/types";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = isAdmin(actor) || actor.permissions.includes("users.write");
  return (
    <Frame kicker={person.role.name} title={person.name} lede={person.email}>
      <SavedNote query={query} />
      {canWrite ? (
        <UserForm
          roles={roles}
          canEditRole={isAdmin(actor)}
          fixedRoleId={person.roleId}
          user={{
            id: person.id,
            name: person.name,
            email: person.email,
            phone: person.phone,
            address: person.address,
            roleId: person.roleId,
            active: person.active,
            notifyOnWeek: person.notifyOnWeek,
          }}
        />
      ) : (
        <p>
          {person.phone} {person.address}
        </p>
      )}
      {isAdmin(actor) && actor.id !== person.id ? (
        <form action={deleteUser}>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Confirm deletion of this account and its load days.
          </label>
          <button className="btn" type="submit">
            Delete account
          </button>
        </form>
      ) : null}
      {!isAdmin(actor) ? <p className="muted">Staff cannot edit roles or delete accounts.</p> : null}
    </Frame>
  );
}
