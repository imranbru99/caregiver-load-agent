import Link from "next/link";
import { Frame, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { shortDate } from "@/lib/format";
import type { Query } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal admin" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <Frame kicker="Journal" title="Posts, including drafts.">
      <SavedNote query={query} />
      <p>
        <Link className="btn btn-rust" href="/admin/blog/new">
          New post
        </Link>
      </p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
            <span className="muted">
              {" "}
              · {post.published ? "Published" : "Draft"} · {shortDate(post.publishedAt)}
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
