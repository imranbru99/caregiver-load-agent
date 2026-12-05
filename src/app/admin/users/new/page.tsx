import { Frame } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const member = roles.find((role) => role.name === "USER");
  return (
    <Frame kicker="People" title="Create an account." lede={isAdmin(actor) ? "Choose the role." : "Staff can open a member account. Staff cannot assign another role."}>
      <UserForm roles={roles} canEditRole={isAdmin(actor)} fixedRoleId={member?.id || ""} />
    </Frame>
  );
}
