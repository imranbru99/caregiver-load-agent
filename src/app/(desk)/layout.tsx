import { DeskFrame } from "@/components/shells";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <DeskFrame user={user}>{children}</DeskFrame>;
}
