import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import type { Query } from "@/lib/types";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <Frame kicker="Media" title="A register of local paths." lede="This page does not upload files. It records a path that already exists in the project, such as /brand/load-scale.svg.">
      <SavedNote query={query} />
      {assets.map((asset) => (
        <form key={asset.id} className="fields card" action={saveMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <label>
            Name
            <input name="name" defaultValue={asset.name} required />
          </label>
          <label>
            Path
            <input name="path" defaultValue={asset.path} required />
          </label>
          <label>
            MIME
            <input name="mime" defaultValue={asset.mime} required />
          </label>
          <label>
            Note
            <textarea name="note" defaultValue={asset.note} />
          </label>
          <button className="btn btn-rust" type="submit">
            Save row
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form key={`${asset.id}-delete`} action={deleteMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <button className="btn" type="submit">
            Remove {asset.name}
          </button>
        </form>
      ))}
      <h2>Add a path</h2>
      <form className="fields" action={saveMedia}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required defaultValue="/brand/" />
        </label>
        <label>
          MIME
          <input name="mime" required defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <textarea name="note" />
        </label>
        <button className="btn btn-rust" type="submit">
          Add path
        </button>
      </form>
    </Frame>
  );
}
