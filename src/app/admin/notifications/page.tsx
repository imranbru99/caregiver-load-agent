import { Frame } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <Frame kicker="Notices" title="Notices across accounts.">
      <div className="grid-2">
        {notes.map((note) => (
          <article key={note.id} className="card">
            <p className="kicker">{note.user.name}</p>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            <p className="muted">
              {longDate(note.createdAt)} · {note.read ? "Read" : "Unread"}
            </p>
          </article>
        ))}
      </div>
      {!notes.length ? <p className="muted">No notices have been filed.</p> : null}
    </Frame>
  );
}
