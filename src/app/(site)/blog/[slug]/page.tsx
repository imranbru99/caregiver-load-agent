import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BoundaryLine } from "@/components/disclaimer";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/format";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <div className="wrap">
      <article className="sheet prose">
        <p className="kicker">{longDate(post.publishedAt)} · {post.authorName}</p>
        <h1 className="title">{post.title}</h1>
        <p className="lede">{post.excerpt}</p>
        {post.content.split("\n\n").map((paragraph) => (
          <p key={paragraph.slice(0, 48)}>{paragraph}</p>
        ))}
        <p>
          <Link href="/blog">All journal notes</Link>
        </p>
        <BoundaryLine />
      </article>
    </div>
  );
}
