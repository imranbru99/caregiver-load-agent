import { explainQueryError, one } from "@/lib/format";
import type { Query } from "@/lib/types";

export function Frame({
  kicker,
  title,
  lede,
  children,
}: {
  kicker: string;
  title: string;
  lede?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="sheet">
      <p className="kicker">{kicker}</p>
      <h1 className="title">{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
      {children}
    </div>
  );
}

export function SavedNote({ query, noun = "Saved." }: { query: Query; noun?: string }) {
  const saved = one(query.saved) === "1";
  const error = explainQueryError(one(query.error));
  const processed = one(query.processed);
  return (
    <>
      {saved ? (
        <p className="note-ok" role="status">
          {noun}
          {processed ? ` Processed ${processed}. Completed ${one(query.completed)}. Failed ${one(query.failed)}.` : ""}
        </p>
      ) : null}
      {error ? (
        <p className="note-bad" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="muted">{children}</p>;
}
