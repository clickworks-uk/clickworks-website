import { AUTOMATION } from "@/lib/resources/articles/automation";
import { AI } from "@/lib/resources/articles/ai";
import { MARKETING } from "@/lib/resources/articles/marketing";
import { SYSTEMS } from "@/lib/resources/articles/systems";
import { readingMinutes, type Article, type Topic } from "@/lib/resources/types";

export { TOPICS } from "@/lib/resources/types";
export type { Article, Block, Topic } from "@/lib/resources/types";

/*
  The library.

  One file per cluster rather than one enormous array, because a blog that
  grows is a blog where two people eventually edit it at once, and because
  a 4,000-line data file is one nobody reads before adding to.

  Reading time is computed from the body rather than typed in, so it
  cannot drift away from the article after an edit.
*/
export const ARTICLES: Article[] = [
  ...AUTOMATION,
  ...AI,
  ...MARKETING,
  ...SYSTEMS,
].map((draft) => ({ ...draft, minutes: readingMinutes(draft.body) }));

/* A duplicate slug would make one of the two unreachable, silently. */
const seen = new Set<string>();
for (const article of ARTICLES) {
  if (seen.has(article.slug)) {
    throw new Error(`Two articles share the slug "${article.slug}".`);
  }
  seen.add(article.slug);
}

export function articleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

/** Newest first, then alphabetical so a shared date has a stable order. */
export function articlesNewestFirst(topic?: Topic): Article[] {
  return ARTICLES.filter((article) => !topic || article.topic === topic).sort(
    (a, b) =>
      b.publishedOn.localeCompare(a.publishedOn) ||
      a.title.localeCompare(b.title),
  );
}

/** Topics that actually have something in them, with their counts. */
export function topicsInUse(): { topic: Topic; count: number }[] {
  const counts = new Map<Topic, number>();
  for (const article of ARTICLES) {
    counts.set(article.topic, (counts.get(article.topic) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
}

/** Others in the same cluster, for the foot of an article. */
export function relatedTo(article: Article, limit = 3): Article[] {
  return articlesNewestFirst(article.topic)
    .filter((other) => other.slug !== article.slug)
    .slice(0, limit);
}

/** "20 December 2026", in UK English. */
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
