import Link from "next/link";
import { Frame } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <Frame kicker="Roles" title="ADMIN, STAFF, and USER." lede={isAdmin(actor) ? "You can edit the permission set on each role." : "You can read the roles. Staff cannot edit them."}>
      <div className="grid-3">
        {roles.map((role) => (
          <article key={role.id} className="card">
            <h2>
              <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
            </h2>
            <p>{role.description}</p>
            <p className="muted">
              {role._count.users} people · {role._count.permissions} permissions
            </p>
          </article>
        ))}
      </div>
    </Frame>
  );
}
