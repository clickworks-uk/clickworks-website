import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Container } from "@/components/Container";
import { ArticleLibrary } from "@/components/ArticleLibrary";
import { articleDate, articlesNewestFirst, topicsInUse } from "@/lib/resources";

export const metadata: Metadata = {
  title: "Resources - Clickworks",
  description:
    "Writing on business automation, AI integration, marketing and the systems underneath them.",
};

export default function ResourcesPage() {
  const articles = articlesNewestFirst().map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    topic: article.topic,
    date: articleDate(article.publishedOn),
    minutes: article.minutes,
  }));

  return (
    <>
      <PageIntro
        title="Resources"
        lede="What we are learning about automating businesses, written down."
      />

      <Container className="pb-8">
        <ArticleLibrary articles={articles} topics={topicsInUse()} />
      </Container>
    </>
  );
}
