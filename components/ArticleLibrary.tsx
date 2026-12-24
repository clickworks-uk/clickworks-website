"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";

/** What a card needs; the article bodies stay on the server. */
export type ArticleCard = {
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  date: string;
  minutes: number;
};

/*
  The articles with their filters. On a wide screen the filters sit down the
  left; on a phone they sit above. Press the plus to open them, tick any
  number of topics, and the list narrows as you tick.
*/
/** How many cards show before "Show more". The rest are there but hidden. */
const PAGE = 24;

export function ArticleLibrary({
  articles,
  topics,
}: {
  articles: ArticleCard[];
  topics: { topic: string; count: number }[];
}) {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);

  // A link such as /resources?topic=ai arrives with that box already ticked.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("topic")?.toLowerCase();
    const match = topics.find(({ topic }) => topic.toLowerCase() === wanted);
    if (match) {
      setChosen([match.topic]);
      setOpen(true);
    }
  }, [topics]);

  const toggle = (topic: string) =>
    setChosen((now) => (now.includes(topic) ? now.filter((t) => t !== topic) : [...now, topic]));

  const shown = chosen.length ? articles.filter((a) => chosen.includes(a.topic)) : articles;

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
      <aside className="lg:sticky lg:top-24 lg:w-56 lg:shrink-0 lg:self-start">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="article-filters"
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between border-y border-line text-left font-retro text-base text-ink"
        >
          <span>
            Filters{chosen.length ? ` (${chosen.length})` : ""}
          </span>
          {open ? <Minus className="size-5" aria-hidden="true" /> : <Plus className="size-5" aria-hidden="true" />}
        </button>

        <fieldset id="article-filters" hidden={!open} className="border-b border-line py-3">
          <legend className="sr-only">Filter by topic</legend>
          {topics.map(({ topic, count }) => (
            <label key={topic} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={chosen.includes(topic)}
                onChange={() => toggle(topic)}
                className="size-5 accent-ink"
              />
              <span className="flex-1">{topic}</span>
              <span className="text-xs text-ink-muted">{count}</span>
            </label>
          ))}
          {chosen.length ? (
            <button
              type="button"
              onClick={() => setChosen([])}
              className="mt-1 min-h-11 text-sm text-ink underline underline-offset-4"
            >
              Clear all
            </button>
          ) : null}
        </fieldset>
      </aside>

      <div className="min-w-0 flex-1">
        <p role="status" className="sr-only">
          {shown.length} articles shown
        </p>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((article, index) => (
            <li key={article.slug} className="min-w-0" hidden={index >= limit}>
              <Link
                href={`/resources/${article.slug}`}
                className="group flex h-full flex-col border border-line bg-paper transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <span className="relative block aspect-16/10 overflow-hidden bg-paper-soft">
                  <Image
                    src={`/article-images/${article.slug}.webp`}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 320px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
                    {article.topic}
                  </span>
                  <h2 className="mt-3 text-balance font-retro text-lg leading-tight tracking-tight text-ink">
                    {article.title}
                  </h2>
                  <span className="mt-3 flex-1 text-sm leading-relaxed text-ink-muted">
                    {article.excerpt}
                  </span>
                  <span className="mt-4 text-xs text-ink-muted">
                    {article.date} · {article.minutes} min read
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {shown.length > limit ? (
          <button
            type="button"
            onClick={() => setLimit((n) => n + PAGE)}
            className="mx-auto mt-8 flex min-h-11 items-center rounded-full border border-line px-6 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            Show more
          </button>
        ) : null}
      </div>
    </div>
  );
}
