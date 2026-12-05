import { notFound } from "next/navigation";
import { Frame, SavedNote } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import type { Query } from "@/lib/types";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <Frame kicker={post.published ? "Published" : "Draft"} title={post.title}>
      <SavedNote query={query} />
      <PostForm
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          authorName: post.authorName,
          published: post.published,
        }}
      />
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn" type="submit">
          Delete post
        </button>
      </form>
    </Frame>
  );
}
