import Link from "next/link";
import { Frame } from "@/components/bits";
import { prisma } from "@/lib/db";
import { shortDate } from "@/lib/format";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="wrap">
      <Frame kicker="Journal" title="How the week is counted." lede="Three published notes on the average, the task total, and the share sentence. Drafts stay in the admin desk.">
        <div className="grid-2">
          {posts.map((post) => (
            <article key={post.id} className="card">
              <p className="muted">{shortDate(post.publishedAt)} · {post.authorName}</p>
              <h2>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p>{post.excerpt}</p>
            </article>
          ))}
        </div>
      </Frame>
    </div>
  );
}
