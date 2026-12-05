import { notFound } from "next/navigation";
import { Frame } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <Frame kicker={longDate(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`}>
      <p>{message.message}</p>
      <form action={deleteMessage}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn" type="submit">
          Remove message
        </button>
      </form>
    </Frame>
  );
}
