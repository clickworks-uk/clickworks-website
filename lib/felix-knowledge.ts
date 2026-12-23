import { ARTICLES } from "@/lib/resources";
import type { Article, Block } from "@/lib/resources/types";

/*
  What Felix has read: every article on the site, searched section by section.

  He answers with the article's own sentences and a link to it, so nothing is
  made up and publishing a new article teaches him without any other change.
  (Record the voice again afterwards, or the device's voice reads the new one.)
*/

/** As much as is comfortable to read in a chat bubble or hear on a call. */
const ANSWER_WORDS = 70;

const STOP = new Set(
  "a an and are as at be been but by can could did do does for from get had has have how i if in into is it its just like me more most my need no not of on or our should so some than that the their them then there these they thing things this to up us was we what when where which who why will with would you your really actually business small work works make use using want way tell explain about give any best good much many long take takes me im ive mean means help worth whats hows tips advice"
    .split(" "),
);

/** Different words people use for what an article calls something else. */
const SAME: Record<string, string> = {
  client: "customer",
  lead: "enquiry",
  chatgpt: "assistant",
  rank: "ranking",
  app: "tool",
  metric: "measure",
  track: "measure",
  kpi: "measure",
  analytic: "measure",
  chase: "follow",
  followup: "follow",
  reply: "respond",
  response: "respond",
  price: "cost",
  vanish: "cold",
  disappear: "cold",
  ghost: "cold",
  generative: "geo",
  connect: "connect",
  link: "connect",
  integrate: "integrat",
  integration: "integrat",
  automate: "automat",
  automation: "automat",
  automating: "automat",
};

function stem(word: string): string {
  if (SAME[word]) return SAME[word];
  let w = word;
  if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return SAME[w] ?? w;
}

export function words(text: string): string[] {
  return (text.toLowerCase().replace(/[’']/g, "").match(/[a-z0-9]+/g) ?? [])
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

/** A block of the article as whole sentences. */
function sentencesIn(block: Block): string[] {
  const parts = typeof block === "string" ? [block] : "list" in block ? block.list : [];
  return parts.flatMap((part) =>
    (part.match(/.+?([.!?]+[”’")]*(?=\s|$)|$)/g) ?? [])
      .map((sentence) => sentence.trim())
      .filter(Boolean)
      .map((sentence) => (/[.!?][”’")]*$/.test(sentence) ? sentence : `${sentence}.`)),
  );
}

type Passage = {
  article: Article;
  sentences: string[];
  title: Set<string>;
  /** Every word of the title, small ones included, to spot the question it answers. */
  asked: string[];
  /** A section that says what to do, going by its heading. */
  practical: boolean;
  heading: Set<string>;
  body: Set<string>;
};

const PASSAGES: Passage[] = ARTICLES.flatMap((article) => {
  const sections: { heading: string; sentences: string[] }[] = [
    { heading: article.excerpt, sentences: [] },
  ];
  for (const block of article.body) {
    if (typeof block !== "string" && "heading" in block) {
      sections.push({ heading: block.heading, sentences: [] });
    } else {
      sections[sections.length - 1].sentences.push(...sentencesIn(block));
    }
  }
  const title = new Set(words(`${article.title} ${article.slug.replace(/-/g, " ")}`));
  const asked = article.title.toLowerCase().match(/[a-z]+/g) ?? [];
  return sections
    .filter((section) => section.sentences.length)
    .map((section) => ({
      article,
      practical:
        section.heading !== article.excerpt &&
        /\b(good|what to do|what works|how to|where to|start|answer first|earn)\b|^what does$/i.test(section.heading),
      sentences: section.sentences,
      title,
      asked,
      heading: new Set(words(section.heading)),
      body: new Set(words(section.sentences.join(" "))),
    }));
});

/** Rare words say more about what is wanted than common ones. */
function weight(word: string): number {
  const seen = PASSAGES.filter((p) => p.body.has(word) || p.heading.has(word)).length;
  return Math.log(1 + PASSAGES.length / (1 + seen));
}

function score(passage: Passage, wanted: string[]) {
  let total = 0;
  let found = 0;
  let named = 0;
  for (const word of wanted) {
    const inTitle = passage.title.has(word);
    const inHeading = passage.heading.has(word);
    const inBody = passage.body.has(word);
    if (!inTitle && !inHeading && !inBody) continue;
    found++;
    if (inTitle || inHeading) named++;
    total += weight(word) * ((inTitle ? 2 : 0) + (inHeading ? 2 : 0) + (inBody ? 1 : 0));
  }
  return { total, found, named };
}

/** The run of sentences in a section that says most about the question. */
function excerpt(sentences: string[], wanted: string[], fromTop: boolean): string {
  let best = { score: -1, text: "" };
  for (let start = 0; start < (fromTop ? 1 : sentences.length); start++) {
    let count = 0;
    const run: string[] = [];
    for (let i = start; i < sentences.length; i++) {
      count += sentences[i].split(/\s+/).length;
      if (run.length && count > ANSWER_WORDS) break;
      run.push(sentences[i]);
    }
    const has = new Set(words(run.join(" ")));
    // A small lean towards the start of the section, where the point usually is.
    const value = wanted.reduce((sum, w) => sum + (has.has(w) ? weight(w) : 0), 0) - start * 0.6;
    if (value > best.score) best = { score: value, text: run.join(" ") };
  }
  return best.text;
}

export const readMore = (slug: string) => `Read the full article at /resources/${slug}`;

/**
 * The answer from the articles, or null if none of them is really about this.
 * `strong` means most of the question is in that one article.
 */
export function fromArticles(question: string): { answer: string; strong: boolean } | null {
  const wanted = [...new Set(words(question))];
  if (!wanted.length) return null;

  const said = new Set(question.toLowerCase().match(/[a-z]+/g) ?? []);
  let best: { passage: Passage; total: number; found: number } | null = null;
  for (const passage of PASSAGES) {
    const { total, found, named } = score(passage, wanted);
    // Enough of the question has to be there, and the article has to be on the subject.
    const enough = wanted.length === 1 ? named === 1 : found >= 2 && named >= 1 && found * 2 >= wanted.length;
    if (!enough) continue;
    // "How long does SEO take?" should reach the article of that name.
    const alike = passage.asked.filter((w) => said.has(w)).length / passage.asked.length;
    // "How do I" and "tips" want the advice more than the story that leads to it.
    const practical = passage.practical && /\b(how (do|can|should|to)|tips|advice)\b/i.test(question) ? 1.6 : 1;
    const value = total * practical + (alike >= 0.6 ? 25 : 8 * alike * alike);
    if (value > (best?.total ?? 0)) best = { passage, total: value, found };
  }
  if (!best) return null;

  const { passage, found } = best;
  // Advice reads wrong from halfway down, so a how-to starts at the first point.
  const fromTop = passage.practical && /\b(how (do|can|should|to)|tips|advice)\b/i.test(question);
  return {
    answer: `${excerpt(passage.sentences, wanted, fromTop)} ${readMore(passage.article.slug)}`,
    strong: found >= 3 && found >= wanted.length * 0.75,
  };
}

/** Every sentence he could quote, for recording. */
export function everyQuote(): string[] {
  return [
    ...PASSAGES.flatMap((passage) => passage.sentences),
    ...ARTICLES.map((article) => readMore(article.slug)),
  ];
}
