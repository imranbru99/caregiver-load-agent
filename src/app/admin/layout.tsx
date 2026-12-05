import { AdminFrame } from "@/components/shells";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  return <AdminFrame user={user}>{children}</AdminFrame>;
}
