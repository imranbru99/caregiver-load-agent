import { Frame } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permission matrix" };

export default async function PermissionsPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({
    include: { permissions: { include: { permission: true } } },
    orderBy: { name: "asc" },
  });
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <Frame kicker="Matrix" title="Who can do what." lede="users.delete and roles.write are admin-only in the server actions, even if a box were ticked for staff.">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((role) => (
                <th key={role.id}>{role.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>
                  <strong>{permission.key}</strong>
                  <div className="muted">{permission.name}</div>
                </td>
                {roles.map((role) => {
                  const on = role.permissions.some((row) => row.permissionId === permission.id);
                  return <td key={role.id}>{on ? "Yes" : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}
