import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/Container";
import { COMPANY, SITE_URL, TRADING_NAME } from "@/lib/company";
import {
  ARTICLES,
  articleBySlug,
  articleDate,
  relatedTo,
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
    openGraph: {
      type: "article",
      siteName: "Clickworks",
      locale: "en_GB",
      url: `/resources/${article.slug}`,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedOn,
      images: [`/article-images/${article.slug}.webp`],
    },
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

  const related = relatedTo(article);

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
    image: `${SITE_URL}/article-images/${article.slug}.webp`,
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

        <div className="relative mt-8 aspect-16/10 overflow-hidden bg-paper-soft">
          <Image
            src={`/article-images/${article.slug}.webp`}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 92vw, 680px"
            className="object-cover"
          />
        </div>

        <div className="mt-10 space-y-5 text-base leading-relaxed text-ink-muted sm:text-lg">
          {article.body.map((block, index) => (
            <Piece key={index} block={block} />
          ))}
        </div>

        {/*
          Others in the same cluster. Internal links between related pieces
          are how a reader finds the second thing and how a crawler works
          out that the site has depth on a subject rather than one page.
        */}
        {related.length > 0 ? (
          <aside className="mt-14 border-t border-line pt-8">
            <h2 className="font-retro text-sm tracking-tight text-ink">
              More on {article.topic.toLowerCase()}
            </h2>
            <ul className="mt-4 space-y-3">
              {related.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/resources/${other.slug}`}
                    className="group flex items-baseline gap-3 text-ink-muted transition-colors hover:text-ink"
                  >
                    <span className="text-base font-medium">{other.title}</span>
                    <span className="shrink-0 text-xs">
                      {other.minutes} min
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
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
