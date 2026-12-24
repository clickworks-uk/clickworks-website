/*
  The bar a new article has to clear before it is published.
  Run with: npx tsx scripts/articles-check.ts
*/
import { existsSync } from "node:fs";
import { ARTICLES } from "../lib/resources";
import type { Article } from "../lib/resources";

/** Articles older than the daily run were written and checked by hand. */
const SINCE = "2026-12-24";

const US_SPELLING = /\b(optimiz\w+|organiz\w+|color|favorite|center|analyz\w+|behavior|catalog)\b/i;
const FIGURE = /\d+(\.\d+)?\s?(%|per ?cent)|\b(studies|research|statistics) (show|suggest|say)/i;

function text(article: Article): string {
  return article.body
    .map((b) => (typeof b === "string" ? b : "heading" in b ? b.heading : b.list.join(" ")))
    .join(" ");
}

const titleWords = (title: string) => new Set(title.toLowerCase().match(/[a-z]{3,}/g) ?? []);

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
const problems: string[] = [];

for (const article of ARTICLES.filter((a) => a.publishedOn >= SINCE)) {
  const say = (problem: string) => problems.push(`${article.slug}: ${problem}`);
  const body = text(article);
  const count = body.split(/\s+/).length;
  const headings = article.body.filter((b) => typeof b !== "string" && "heading" in b).length;

  if (count < 420) say(`only ${count} words`);
  if (headings < 4) say(`only ${headings} headings`);
  if (article.excerpt.length > 200) say("excerpt over 200 characters");
  if (article.publishedOn > today) say("dated in the future");
  if (!existsSync(`public/article-images/${article.slug}.webp`)) say("no cover image");
  const us = `${article.title} ${article.excerpt} ${body}`.match(US_SPELLING);
  if (us) say(`US spelling "${us[0]}"`);
  const figure = body.match(FIGURE);
  if (figure) say(`unsupported figure or claim "${figure[0]}"`);

  const mine = titleWords(article.title);
  for (const other of ARTICLES) {
    if (other === article) continue;
    const theirs = titleWords(other.title);
    const shared = [...mine].filter((w) => theirs.has(w)).length;
    if (shared / Math.min(mine.size, theirs.size) > 0.8) say(`title too close to ${other.slug}`);
  }
}

console.log(problems.length ? problems.join("\n") : "all articles pass");
process.exit(problems.length ? 1 : 0);
