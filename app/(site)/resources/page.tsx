import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/PageIntro";
import { Container } from "@/components/Container";
import { articleDate, articlesNewestFirst } from "@/lib/resources";
import { ENQUIRY_HREF } from "@/lib/links";

export const metadata: Metadata = {
  title: "Resources - Clickworks",
  description:
    "Writing on business automation, AI integration and the systems underneath them.",
};

export default function ResourcesPage() {
  const articles = articlesNewestFirst();

  return (
    <>
      <PageIntro
        title="Resources"
        lede="What we are learning about automating businesses, written down."
      />

      <Container className="pb-24 sm:pb-32">
        {articles.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-paper-soft px-6 py-10 text-center">
            <p className="text-base leading-relaxed text-ink-muted">
              The first articles are being written. They will land here —
              practical pieces on automating the work a business repeats,
              rather than another page about how AI is the future.
            </p>
            <Link
              href={ENQUIRY_HREF}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong"
            >
              Ask us something instead
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <li key={article.slug} className="min-w-0">
                <Link
                  href={`/resources/${article.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-6 transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
                    {article.topic}
                  </p>
                  <h2 className="mt-3 text-balance font-retro text-xl leading-tight tracking-tight text-ink">
                    {article.title}
                  </h2>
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
        )}
      </Container>
    </>
  );
}
