/**
 * Resources: the articles Clickworks publishes.
 *
 * Plain data rather than a CMS, because a CMS is a monthly bill and a
 * login for something a handful of people edit a handful of times a
 * month. Add an entry, push, and it is live — and the file's history is
 * the edit history.
 *
 * Three rules worth keeping:
 *
 *   - `slug` is the URL and must not change once an article is published.
 *     Search engines and anyone who linked to it are relying on it.
 *   - `publishedOn` is the real date it went up. Back-dating an article to
 *     make the blog look busier is the kind of thing that works until
 *     somebody checks.
 *   - No figure goes in an article unless it can be sourced. "Most
 *     businesses waste 40% of their week on admin" is the sort of line
 *     that reads well, cannot be stood up, and is the first thing a
 *     sceptical reader will search for.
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

const AUTHOR = "Clickworks";

export const ARTICLES: Article[] = [
  {
    slug: "what-can-a-small-business-actually-automate",
    title: "What can a small business actually automate?",
    excerpt:
      "Not everything, and not the part you are probably thinking of. A plain test for what is worth handing to software, and the jobs that usually pay for themselves first.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "Automation",
    minutes: 6,
    body: [
      "Most conversations about automation start in the wrong place: with a tool somebody saw, rather than with a job somebody is sick of doing. That is why so many of them end with a subscription nobody uses.",
      "The useful question is narrower. Not \"what could AI do for us\", but \"which of the things we do every week is the same every week\". That list is usually shorter than people expect, and more valuable than they expect.",
      { heading: "The test" },
      "A job is a good candidate for automation when three things are true at once:",
      {
        list: [
          "It happens repeatedly. Once a quarter is rarely worth the build; several times a week almost always is.",
          "The rules are stable. You could write the steps on a card and hand it to a new starter, and they would get it right most of the time.",
          "The information it needs already exists somewhere — in your inbox, your spreadsheet, your booking system — rather than living only in somebody's head.",
        ],
      },
      "If all three hold, software can do it. If the third one fails, the automation project is really a data project first, and pretending otherwise is how these things stall.",
      { heading: "Where it usually pays first" },
      "In a small business, the same handful of jobs tend to come up, whatever the trade.",
      {
        list: [
          "Getting an enquiry into the system. Someone fills in a form or sends an email, and a person re-types it into a CRM or a spreadsheet. This is pure copying, and copying is what computers are for.",
          "The follow-up nobody got round to. A quote went out, nothing came back, and chasing it is somebody's fourth priority. Automated follow-up is not about pestering people — it is about the reply that would have happened if anyone had asked.",
          "Booking and reminders. Confirmations, the day-before nudge, the rebooking prompt. Missed appointments are a cost that is almost entirely preventable.",
          "Invoicing and chasing payment. Raising the invoice from the job, sending it, and a polite sequence when it goes past due.",
          "Moving data between systems. The quoting tool that does not talk to the accounts package, so someone keys the same numbers in twice.",
          "The weekly report. Pulling the same numbers from the same places into the same format, every Monday.",
        ],
      },
      "None of these are glamorous. That is rather the point: the work that is boring enough to automate is the work that is boring to do.",
      { heading: "What to leave alone" },
      "Some things should stay with people, and not only for sentimental reasons.",
      "Anything where the judgement is the job — pricing an unusual piece of work, deciding whether to take a difficult client, handling a complaint that has gone wrong. You can automate the admin around those decisions without automating the decision.",
      "Anything that is different every time. If the rules change with each case, you are not writing an automation, you are writing a very expensive set of exceptions.",
      "And anything where the customer would be worse off for it. A business that automates its way out of ever speaking to anyone has saved money and lost the thing people were paying for.",
      { heading: "The part most people skip" },
      "Before any of this, write down what actually happens now. Not what the process document says, not what it is supposed to be — what somebody genuinely does, in order, including the bit where they check the other spreadsheet.",
      "This is unglamorous and it is where most of the value is. Half the time, writing it down reveals a step that exists because of a system that was replaced two years ago. Deleting a step costs nothing and is faster than automating it.",
      { heading: "Where to start" },
      "Pick one job. Preferably one that annoys somebody specific, because they will tell you honestly whether it worked.",
      "Automate it so that a person still sees the result before it goes out — a draft they approve rather than a message that sends itself. Live with that for a fortnight. If the drafts are consistently right, you can let more of it run unattended. If they are not, you have learned something cheaply instead of expensively.",
      "Then do the next one. Businesses that get value from this do it as a habit, not a project with an end date.",
    ],
  },

  {
    slug: "ai-integration-versus-buying-another-ai-tool",
    title: "AI integration, or just another AI tool?",
    excerpt:
      "Buying a tool is easy and it is why most companies now have six of them. The difference between AI bolted on beside your systems and AI built into them.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "AI Integration",
    minutes: 5,
    body: [
      "There is a particular kind of meeting where someone demonstrates an AI tool, everyone agrees it is impressive, and it is bought. Six months later it has three users and nobody can remember what it was for.",
      "The tool was usually fine. The problem is that it sat beside the business rather than inside it.",
      { heading: "What \"bolted on\" looks like" },
      "A separate login. A separate place to paste things into. A separate output that someone then copies back into the system where the work actually lives.",
      "Every one of those steps is a place where a person has to remember to do something. Adoption dies at the first one. If using the clever new thing is more effort than the old way, people use the old way, and they are right to.",
      { heading: "What integrated means in practice" },
      "Integrated means the AI runs where the work already happens, triggered by something that was going to happen anyway.",
      {
        list: [
          "An enquiry arrives and the summary is already on the record when someone opens it — nobody asked for it.",
          "A quote is drafted from the job details that are already in the system, and the person who would have written it now edits it instead.",
          "A call is logged and the follow-up actions appear on the right customer, not in a separate notes app.",
          "The weekly report writes its own first draft from the numbers it already has access to.",
        ],
      },
      "The test is whether anybody has to go somewhere new. If they do, it is a tool. If they do not, it is integration.",
      { heading: "Why this is more work, and worth it" },
      "Buying a tool takes an afternoon. Integration takes longer, because it means connecting to the systems you already run, matching how your business actually describes things, and deciding what happens when the AI gets it wrong.",
      "That last part is the one worth paying attention to. An integrated system needs an answer to \"and then what\" — who sees the output before it reaches a customer, how a bad one is caught, how you undo it. A standalone tool pushes that question onto whoever happens to be using it.",
      { heading: "Questions worth asking before you buy anything" },
      {
        list: [
          "Where does the output end up? If the answer is \"you copy it out\", you have bought a tool.",
          "What already triggers it? If the answer is \"someone remembers to open it\", adoption will be poor.",
          "Who checks it before a customer sees it, and how do they stop it?",
          "What happens to your data — where is it stored, who can see it, and can you get it back?",
          "If you stopped paying next year, what would you have left?",
        ],
      },
      { heading: "The honest version" },
      "Plenty of businesses genuinely do just need a good tool, used well. Integration is worth it when the same information is being moved between systems by hand, when the AI's output needs to land somewhere specific to be useful, or when you want it running without anyone remembering to run it.",
      "If none of those are true yet, buy the tool, use it properly, and come back when the copying starts.",
    ],
  },

  {
    slug: "choosing-a-crm-for-a-small-uk-business",
    title: "Choosing a CRM for a small UK business",
    excerpt:
      "The feature list is rarely the problem. A CRM fails because nobody fills it in — so the question is which one your team will actually use.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "CRM & Systems",
    minutes: 6,
    body: [
      "Nearly every small business that has abandoned a CRM abandoned it for the same reason. Not price, not features: nobody kept it up to date, so it stopped being true, and once it is not true nobody trusts it, and once nobody trusts it nobody updates it.",
      "That means the selection question is not \"which has the most features\". It is \"which one will still be accurate in six months\".",
      { heading: "Work out what you need it to answer" },
      "Before looking at any product, write down the questions you want to be able to answer instantly. Something like:",
      {
        list: [
          "Who enquired this month and what happened to them?",
          "What have we quoted that we have not heard back on?",
          "When did we last speak to this customer, and about what?",
          "What is due to be invoiced?",
        ],
      },
      "Those questions define the fields you actually need. Everything beyond them is a field somebody will leave blank, and a half-filled record is worse than no record because it looks complete.",
      { heading: "The thing that decides whether it is used" },
      "How much typing does it take to log something after a phone call?",
      "If the answer is more than a few seconds, it will not happen on a busy day, and busy days are the ones that matter. Judge every option on that one interaction more heavily than on anything in the brochure.",
      "The second thing: does it fill itself in? A CRM where the website enquiry arrives as a record on its own, with the email thread attached, starts accurate and stays accurate. One that depends entirely on people remembering starts accurate and decays.",
      { heading: "Things specific to the UK" },
      {
        list: [
          "UK GDPR applies to everything in there. You need to know where the data is stored, who the provider's sub-processors are, and how to delete a person's record properly when they ask.",
          "Check it handles your dates, your currency and your addresses without a fight. Software written for a single-country market elsewhere often does not.",
          "If it will touch invoicing, check how it sits with Making Tax Digital and with whatever your accountant uses. The integration you need is usually to the accounts package, not to the CRM's own billing module.",
          "Support hours in your time zone matter more than people expect, on the day something breaks.",
        ],
      },
      { heading: "Migration is the expensive part" },
      "Whatever you move from — a spreadsheet, an inbox, an older system — the data will be messier than you think. Duplicates, people who have left, companies that have been renamed.",
      "Clean it before it goes in, not after. A fresh CRM filled with old mess is a new place to not trust.",
      "And keep the old thing readable for a while. Not running, not being updated — just readable, in case something was missed.",
      { heading: "A reasonable way to choose" },
      "Shortlist two or three. Put the same ten real records into each, with real messiness. Have the people who will actually use it log a call in each one and tell you which they would rather do fifty times.",
      "That exercise takes a day and is a better predictor than any amount of comparison reading.",
      { heading: "When the answer is not a CRM" },
      "If the real problem is that three systems do not talk to each other, a fourth system will not fix it. Sometimes the right answer is connecting what you already have, and sometimes it is a spreadsheet that one person owns properly.",
      "A CRM earns its place when there are enough people, enough enquiries and enough follow-up that nobody can hold it in their head any more. Before that, it is overhead.",
    ],
  },

  {
    slug: "what-is-geo-generative-engine-optimisation",
    title: "What is GEO, and does it replace SEO?",
    excerpt:
      "Generative engine optimisation is about being the source an AI assistant quotes. It overlaps with SEO more than the acronym suggests — and it does not replace it.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "SEO & GEO",
    minutes: 5,
    body: [
      "A growing share of people asking a question never see a list of ten blue links. They ask an assistant, get a paragraph, and act on it. GEO — generative engine optimisation — is the work of being in that paragraph.",
      "It is a genuinely new problem, and also, mostly, an old one wearing a new acronym.",
      { heading: "What is actually different" },
      "In search, you are competing for a position on a page and the click that follows. In a generated answer there is no page and often no click: you are competing to be the thing the model says, and ideally to be named while it says it.",
      "That changes what a good page looks like.",
      {
        list: [
          "An answer that can be lifted. A clear, self-contained statement near the top beats the same point buried in the fifth paragraph after an anecdote.",
          "Structure that survives extraction. Real headings, real lists, one idea per section — so a model can take a piece without taking the mess around it.",
          "Specifics. Vague copy cannot be quoted usefully, so it is not. Named things, concrete steps and plain definitions get picked up.",
          "Being checkable. Claims that can be verified elsewhere travel better than claims that cannot.",
          "Being consistent off your own site. What your site says and what directories, profiles and listings say should agree.",
        ],
      },
      { heading: "What has not changed" },
      "Assistants are reading the web. They find pages the same way search does, they favour sources that are already credible, and they cannot cite a page they cannot reach.",
      "So the unglamorous foundations still decide most of it: the site loads quickly, pages are crawlable, titles describe the content, internal links make sense, and the information is accurate. A site that is invisible to search is invisible to the assistants reading it.",
      "This is why \"GEO replaces SEO\" is the wrong framing. The same page can win both, and the work that makes a page quotable also tends to make it rank.",
      { heading: "The awkward part" },
      "You get less traffic from an answer that satisfies the reader completely. Someone who asks what your opening hours are and is told does not visit your site, and that is a good outcome for them.",
      "Which means judging this by sessions alone will mislead you. The things worth watching are whether you are mentioned when people ask about your category, whether the answers given about you are correct, and whether the enquiries that do arrive are better informed.",
      { heading: "What to do about it" },
      {
        list: [
          "Write the pages that answer the questions your customers actually ask, in the words they use.",
          "Put the answer first, then the detail. Not the other way round.",
          "Keep the facts about your business identical everywhere they appear.",
          "Mark up what can be marked up — organisation, products, articles, frequently asked questions — so the structure is explicit rather than inferred.",
          "Check what the assistants currently say about you. It is the cheapest audit available, and occasionally alarming.",
        ],
      },
      "None of this is a trick, which is rather the point. The systems doing the summarising are built to favour sources that are clear, specific and correct. That has always been the advice; there is now a second reason to take it.",
    ],
  },

  {
    slug: "write-down-what-actually-happens",
    title: "Before you automate anything, write down what actually happens",
    excerpt:
      "The step most automation projects skip, and the reason they stall. Mapping a process in plain terms, and what it usually turns up.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "Automation Audit",
    minutes: 4,
    body: [
      "Ask a business how it handles a new enquiry and you will get a confident, tidy answer. Watch it happen and you will see something else: a form that emails two people, one of whom copies it into a spreadsheet, while the other replies directly and forgets to tell anyone.",
      "Both versions are true. The tidy one is how it is supposed to work, and the messy one is what you would be automating.",
      { heading: "How to map it without it becoming a project" },
      "Take one process. Follow a single real case through it, start to finish, and write down each step as it actually occurs. Not what should happen — what did.",
      "For each step, note three things: who does it, what they need in front of them, and what they produce. That is enough. Flowcharting software is not required and usually slows this down.",
      "Do it for three or four recent cases rather than one. The differences between them are where the interesting parts are.",
      { heading: "What this usually turns up" },
      {
        list: [
          "A step that exists because of a system you no longer use.",
          "The same information keyed in twice, in two places, by two people.",
          "A handover that depends on one person noticing something, with nothing to catch it when they do not.",
          "A delay that everyone has stopped seeing — the quote that waits two days because it needs a signature from someone who is rarely at a desk.",
          "A step nobody can explain, which is usually the most interesting one.",
        ],
      },
      "A good proportion of what you find can be deleted or simplified without any software at all. Do that first. Automating a step that should not exist makes it permanent.",
      { heading: "Then decide what is worth building" },
      "With the map in front of you, the candidates are obvious: the copying, the chasing, the waiting for someone to notice. Rank them by how often they happen and how much it costs when they go wrong, and start at the top.",
      "Be honest about the ones that look automatable but are not. If a step requires judgement that nobody can write down, software will not acquire it.",
      { heading: "Keep the map" },
      "It dates quickly, which is a feature. When something changes, the difference between the map and reality is the clearest signal you will get that a process has drifted — and it saves having this conversation from scratch next year.",
      "This is the whole of what an automation audit is, done properly: not a sales exercise, but a written account of what your business does now, with the obvious waste marked on it.",
    ],
  },
];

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
