/**
 * What an article is.
 *
 * Three rules, and they are the difference between a library worth having
 * and a liability:
 *
 *   - `slug` is the URL and must not change once published. Search engines
 *     and anyone who linked to it are relying on it.
 *   - `publishedOn` is the real date it went up. Back-dating to look busier
 *     works until somebody checks.
 *   - No figure goes in unless it can be sourced. "Most businesses waste
 *     40% of their week on admin" writes itself, cannot be stood up, and is
 *     the first thing a sceptical reader searches for.
 *
 * And the rule behind those: one article per real question somebody asks,
 * written to be worth reading on its own. A page that exists to hold a
 * keyword is what Google calls scaled content abuse, and the penalty for
 * it lands on the whole domain rather than the page.
 */
export type Article = {
  /** The URL at /resources/<slug>. Fixed once published. */
  slug: string;
  title: string;
  /** One or two lines for the card and the meta description. */
  excerpt: string;
  /** ISO date, e.g. "2026-12-20". */
  publishedOn: string;
  /** Who wrote it. Shown on the article. */
  author: string;
  /** Grouping, shown as the eyebrow and used by the filter. */
  topic: Topic;
  /** Roughly how long it takes to read, in minutes. */
  minutes: number;
  /** The body. A string is a paragraph. */
  body: Block[];
};

export type Block = string | { heading: string } | { list: string[] };

/**
 * The clusters. Kept short on purpose: a filter with thirty options is a
 * filter nobody uses, and a topic with one article in it looks abandoned.
 */
export const TOPICS = [
  "Automation",
  "AI",
  "Marketing",
  "Systems",
] as const;

export type Topic = (typeof TOPICS)[number];

export const AUTHOR = "Clickworks";

/** Roughly 200 words a minute, rounded up, minimum 1. */
export function readingMinutes(body: Block[]): number {
  const words = body.reduce((total, block) => {
    if (typeof block === "string") return total + block.split(/\s+/).length;
    if ("heading" in block) return total + block.heading.split(/\s+/).length;
    return (
      total +
      block.list.reduce((sum, item) => sum + item.split(/\s+/).length, 0)
    );
  }, 0);
  return Math.max(1, Math.round(words / 200));
}
