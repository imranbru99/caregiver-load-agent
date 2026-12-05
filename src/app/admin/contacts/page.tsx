import Link from "next/link";
import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import type { Query } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <Frame kicker="Messages" title="Contact form inbox." lede="Messages are stored here. The desk does not send email.">
      <SavedNote query={query} />
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
            <span className="muted">
              {" "}
              · {message.name} · {longDate(message.createdAt)}
            </span>
          </li>
        ))}
      </ul>
      {!messages.length ? <p className="muted">No messages yet.</p> : null}
    </Frame>
  );
}
