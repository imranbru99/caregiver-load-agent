import Link from "next/link";
import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import type { Query } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({
    include: { role: true },
    orderBy: { name: "asc" },
  });
  return (
    <Frame kicker="People" title="Accounts on this install." lede={isAdmin(actor) ? "You can assign roles and delete accounts." : "You can update contact details. You cannot edit roles or delete accounts."}>
      <SavedNote query={query} />
      {isAdmin(actor) || actor.permissions.includes("users.write") || actor.role === "STAFF" ? (
        <p>
          <Link className="btn btn-rust" href="/admin/users/new">
            New account
          </Link>
        </p>
      ) : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                </td>
                <td>{person.email}</td>
                <td>{person.role.name}</td>
                <td>{person.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}
