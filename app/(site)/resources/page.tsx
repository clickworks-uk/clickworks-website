import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import { Container } from "@/components/Container";
import { ArticleCarousel } from "@/components/ArticleCarousel";
import { ToolCarousel } from "@/components/ToolCarousel";
import {
  ARTICLES,
  articleDate,
  articlesNewestFirst,
  topicsInUse,
  TOPICS,
  type Topic,
} from "@/lib/resources";
import { clsx } from "@/lib/clsx";
import { ENQUIRY_HREF } from "@/lib/links";

export const metadata: Metadata = {
  title: "Resources - Clickworks",
  description:
    "Writing on business automation, AI integration, marketing and the systems underneath them, and the tools we build with.",
};

/*
  The filter is a link per topic rather than a dropdown, so each one is a
  real URL that can be indexed, shared and linked to. It is also why this
  page reads its state from the query string instead of holding it in the
  browser.
*/
function readTopic(value: string | undefined): Topic | undefined {
  return TOPICS.find((topic) => topic.toLowerCase() === value?.toLowerCase());
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic: raw } = await searchParams;
  const topic = readTopic(raw);
  const articles = articlesNewestFirst(topic);
  const topics = topicsInUse();

  return (
    <>
      <PageIntro
        title="Resources"
        lede="What we are learning about automating businesses, written down."
      />

      {ARTICLES.length === 0 ? (
        <Container className="pb-16">
          <div className="mx-auto max-w-xl border border-dashed border-line bg-paper-soft px-6 py-10 text-center">
            <p className="text-base leading-relaxed text-ink-muted">
              The first articles are being written.
            </p>
            <Link
              href={ENQUIRY_HREF}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong"
            >
              Ask us something instead
            </Link>
          </div>
        </Container>
      ) : (
        <>
          {!topic ? (
            <div className="pb-10">
              <ArticleCarousel />
            </div>
          ) : null}

          <Container className="pb-20 sm:pb-24">
            {/* ---- filter ---- */}
            <nav aria-label="Filter by topic" className="flex flex-wrap gap-2">
              <FilterLink href="/resources" current={!topic}>
                All <Count n={ARTICLES.length} />
              </FilterLink>
              {topics.map(({ topic: name, count }) => (
                <FilterLink
                  key={name}
                  href={`/resources?topic=${name.toLowerCase()}`}
                  current={topic === name}
                >
                  {name} <Count n={count} />
                </FilterLink>
              ))}
            </nav>

            <h2 className="mt-8 font-retro text-sm tracking-tight text-ink">
              {topic ? `${topic} — ${articles.length} article${articles.length === 1 ? "" : "s"}` : "Everything"}
            </h2>

            {/* ---- the library ---- */}
            <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <li key={article.slug} className="min-w-0">
                  <Link
                    href={`/resources/${article.slug}`}
                    className="group flex h-full flex-col border border-line bg-paper p-6 transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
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
                </li>
              ))}
            </ul>
          </Container>
        </>
      )}

      <div className="pb-20 sm:pb-28">
        <ToolCarousel />
      </div>
    </>
  );
}

function FilterLink({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors pointer-coarse:min-h-11",
        current
          ? "border-ink bg-ink text-paper"
          : "border-line text-ink-muted hover:border-ink hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}

function Count({ n }: { n: number }) {
  return <span className="text-xs opacity-60">{n}</span>;
}
