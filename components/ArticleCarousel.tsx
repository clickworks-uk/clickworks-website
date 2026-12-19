import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Carousel } from "@/components/Carousel";
import { articleDate, articlesNewestFirst } from "@/lib/resources";

/**
 * The articles, as a rail.
 *
 * Cards are a fixed width and the rail scrolls, so the number of articles
 * does not change the shape of the page — the first one looks the same
 * with five published as it will with fifty.
 */
export function ArticleCarousel() {
  const articles = articlesNewestFirst();
  if (articles.length === 0) return null;

  return (
    <Carousel label="Articles" heading="Latest" arrowsPlacement="header" align="start">
      {articles.map((article) => (
        <article
          key={article.slug}
          className="flex w-[clamp(260px,78vw,340px)] shrink-0 snap-start"
        >
          <Link
            href={`/resources/${article.slug}`}
            className="group flex h-full w-full flex-col border border-line bg-paper p-6 transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
              {article.topic}
            </p>
            <h3 className="mt-3 text-balance font-retro text-xl leading-tight tracking-tight text-ink">
              {article.title}
            </h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-muted">
              {article.excerpt}
            </p>
            <p className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
              <span>{articleDate(article.publishedOn)}</span>
              <span aria-hidden="true">·</span>
              <span>{article.minutes} min read</span>
              <ArrowRight
                className="ml-auto size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </p>
          </Link>
        </article>
      ))}
    </Carousel>
  );
}
