/**
 * Resources: the articles Clickworks publishes.
 *
 * Plain data rather than a CMS, because a CMS is a monthly bill and a
 * login for something a handful of people edit a handful of times a
 * month. Add an entry, push, and it is live — and the file's history is
 * the edit history.
 *
 * Two rules worth keeping:
 *
 *   - `slug` is the URL and must not change once an article is published.
 *     Search engines and anyone who linked to it are relying on it.
 *   - `publishedOn` is the real date it went up. Back-dating an article to
 *     make the blog look busier is the kind of thing that works until
 *     somebody checks.
 */

export type Article = {
  /** The URL at /resources/<slug>. Fixed once published. */
  slug: string;
  title: string;
  /** One or two lines for the card and the meta description. */
  excerpt: string;
  /** ISO date, e.g. "2026-12-19". */
  publishedOn: string;
  /** Who wrote it. Shown on the article. */
  author: string;
  /** For filtering and for the eyebrow on the card, e.g. "Automation". */
  topic: string;
  /** Roughly how long it takes to read, in minutes. */
  minutes: number;
  /**
   * The article body. A string is a paragraph; a heading is
   * { heading: "..." }; a list is { list: ["...", "..."] }.
   */
  body: Block[];
};

export type Block = string | { heading: string } | { list: string[] };

/*
  No articles yet, and the page says so rather than showing a page of
  placeholder posts under the Clickworks name. Add the first entry here
  and the listing, the article page, the sitemap and the team dashboard's
  count all pick it up with no other change.
*/
export const ARTICLES: Article[] = [];

export function articleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

/** Newest first, which is the order the listing wants. */
export function articlesNewestFirst(): Article[] {
  return [...ARTICLES].sort((a, b) =>
    b.publishedOn.localeCompare(a.publishedOn),
  );
}

/** The topics actually in use, for the listing's filter row. */
export function topics(): string[] {
  return [...new Set(ARTICLES.map((article) => article.topic))].sort();
}

/** "19 December 2026", in UK English. */
export function articleDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
