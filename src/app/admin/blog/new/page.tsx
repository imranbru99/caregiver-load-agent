import { Frame } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <Frame kicker="Journal" title="Write a post.">
      <PostForm />
    </Frame>
  );
}
