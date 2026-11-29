import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/Container";
import { BLOG_POSTS } from "@/lib/content";

type Params = { slug: string };

/** Every post is known at build time, so each gets a static page. */
export function generateStaticParams(): Params[] {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

function findPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return { title: "Not found - Clickworks" };

  return {
    title: `${post.title} - Clickworks`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
    },
  };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const post = findPost((await params).slug);
  // A slug that is not in the data is a 404, not an empty article.
  if (!post) notFound();

  return (
    <article className="pb-16 pt-12 sm:pb-24 sm:pt-20">
      <Container className="max-w-3xl">
        <Link
          href="/community#blog"
          className="group inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-[translate] duration-200 ease-(--ease-out-soft) group-hover:-translate-x-1 motion-reduce:transition-none"
          />
          All posts
        </Link>

        <p className="mt-8 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true"> &middot; </span>
          {post.minutes} min read
        </p>

        <h1 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>

        <p className="mt-5 text-balance text-lg leading-snug text-ink-muted">
          {post.excerpt}
        </p>

        {post.image && (
          <div className="relative mt-10 aspect-video w-full overflow-hidden bg-paper-soft ring-1 ring-line">
            <Image
              src={post.image}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 48rem"
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* max-w on the column, not the prose: 65-75 characters a line. */}
        <div className="mt-10 flex flex-col gap-6">
          {post.body.map((paragraph, i) => (
            <p key={i} className="text-base leading-relaxed text-ink sm:text-lg">
              {paragraph}
            </p>
          ))}
        </div>
      </Container>
    </article>
  );
}
