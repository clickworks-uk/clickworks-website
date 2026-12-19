import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/Container";
import { COMPANY, SITE_URL, TRADING_NAME } from "@/lib/company";
import {
  ARTICLES,
  articleBySlug,
  articleDate,
  type Block,
} from "@/lib/resources";

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = articleBySlug(slug);
  if (!article) return { title: "Resources - Clickworks" };

  return {
    title: `${article.title} - Clickworks`,
    description: article.excerpt,
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articleBySlug(slug);
  if (!article) notFound();

  /*
    Article markup, so the structure of the piece is stated rather than
    inferred — by search, and by the assistants that summarise it. The
    articles here argue for doing this; the site should do it too.
  */
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedOn,
    dateModified: article.publishedOn,
    inLanguage: "en-GB",
    author: { "@type": "Organization", name: article.author },
    publisher: {
      "@type": "Organization",
      name: TRADING_NAME,
      legalName: COMPANY.legalName,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/resources/${article.slug}`,
    },
  };

  return (
    <Container className="py-14 sm:py-20">
      <script
        type="application/ld+json"
        // The object is ours, built from our own data, not user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <article className="mx-auto max-w-[68ch]">
        <Link
          href="/resources"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All resources
        </Link>

        <p className="mt-8 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
          {article.topic}
        </p>
        <h1 className="mt-3 text-balance font-retro text-3xl leading-tight tracking-tight text-ink sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-4 text-sm text-ink-muted">
          {article.author} · <time dateTime={article.publishedOn}>{articleDate(article.publishedOn)}</time> · {article.minutes} min read
        </p>

        <div className="mt-10 space-y-5 text-base leading-relaxed text-ink-muted sm:text-lg">
          {article.body.map((block, index) => (
            <Piece key={index} block={block} />
          ))}
        </div>
      </article>
    </Container>
  );
}

function Piece({ block }: { block: Block }) {
  if (typeof block === "string") return <p>{block}</p>;

  if ("heading" in block) {
    return (
      <h2 className="pt-4 font-retro text-xl tracking-tight text-ink sm:text-2xl">
        {block.heading}
      </h2>
    );
  }

  return (
    <ul className="list-disc space-y-2 pl-6">
      {block.list.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
