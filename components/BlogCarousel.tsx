import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Carousel } from "@/components/Carousel";
import { PhotoSlot } from "@/components/PageIntro";
import { BLOG_POSTS } from "@/lib/content";

/** "18 November 2026" — written out, so it cannot be read month-first. */
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * The blog rail. Each card is one link covering the whole card, so the
 * target is the card rather than a small "read more" at the bottom of it.
 *
 * Renders nothing at all when there are no posts: an empty rail under a
 * heading reads as broken, and the section is better absent than hollow.
 */
export function BlogCarousel() {
  if (BLOG_POSTS.length === 0) return null;

  // Newest first, whatever order the data happens to be in.
  const posts = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section id="blog" className="scroll-mt-20 py-16 sm:py-24">
      <Carousel
        label="Blog posts"
        heading="From the blog"
        subheading="What we are learning, and what we would do differently."
        arrowsPlacement="header"
        align="start"
        rule
      >
        {posts.map((post) => (
          <article
            key={post.slug}
            className="w-[78vw] shrink-0 sm:w-[20rem] lg:w-[22rem]"
          >
            <Link href={`/blog/${post.slug}`} className="group block">
              {post.image ? (
                <div className="relative aspect-video w-full overflow-hidden bg-paper-soft ring-1 ring-line">
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 78vw, 22rem"
                    className="object-cover transition-transform duration-500 ease-(--ease-out-soft) group-hover:scale-[1.03]"
                  />
                </div>
              ) : (
                <PhotoSlot className="aspect-video w-full" label={post.title} />
              )}

              <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden="true"> &middot; </span>
                {post.minutes} min read
              </p>

              <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-ink">
                {post.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {post.excerpt}
              </p>

              <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 group-hover:decoration-ink">
                Read it
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-[translate] duration-200 ease-(--ease-out-soft) group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </span>
            </Link>
          </article>
        ))}
      </Carousel>
    </section>
  );
}
