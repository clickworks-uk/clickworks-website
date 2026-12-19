import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Container } from "@/components/Container";
import { ArticleCarousel } from "@/components/ArticleCarousel";
import { ToolCarousel } from "@/components/ToolCarousel";
import { articlesNewestFirst } from "@/lib/resources";
import { ENQUIRY_HREF } from "@/lib/links";

export const metadata: Metadata = {
  title: "Resources - Clickworks",
  description:
    "Writing on business automation, AI integration and the systems underneath them, and the tools we build with.",
};

export default function ResourcesPage() {
  const articles = articlesNewestFirst();

  return (
    <>
      <PageIntro
        title="Resources"
        lede="What we are learning about automating businesses, written down."
      />

      {articles.length === 0 ? (
        <Container className="pb-16">
          <div className="mx-auto max-w-xl border border-dashed border-line bg-paper-soft px-6 py-10 text-center">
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
        </Container>
      ) : (
        <div className="pb-4">
          <ArticleCarousel />
        </div>
      )}

      <div className="pb-20 sm:pb-28">
        <ToolCarousel />
      </div>
    </>
  );
}
