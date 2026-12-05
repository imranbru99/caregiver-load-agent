import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";
import type { Query } from "@/lib/types";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireUser();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <Frame kicker="Notices" title="In-app notes from the week job." lede="Nothing here is emailed. A changed week file can leave a notice if you opted in.">
      <SavedNote query={query} noun="Notices updated." />
      <form action={markAllNotifications} className="no-print">
        <button className="btn" type="submit">
          Mark all read
        </button>
      </form>
      <div className="grid-2">
        {notes.map((note) => (
          <article key={note.id} className="card">
            <p className="kicker">{note.read ? "Read" : "New"}</p>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            <p className="muted">{longDate(note.createdAt)}</p>
            {note.read ? null : (
              <form action={markNotification}>
                <input type="hidden" name="id" value={note.id} />
                <button className="btn" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
      {!notes.length ? <p className="muted">No notices yet. They appear after LOAD_WEEK files a changed week.</p> : null}
    </Frame>
  );
}
