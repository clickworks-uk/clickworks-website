import { COMPANY } from "@/lib/company";
import { SERVICE_SLIDES } from "@/lib/content";
import { ARTICLES } from "@/lib/resources";

/*
  Felix without an AI model.

  Costs nothing to run: he picks an answer by the words in the question,
  and everything he says comes from what the site already publishes. When
  he has no answer he says so and points at the enquiry form, which is
  better than a confident guess. If an ANTHROPIC_API_KEY is ever set, the
  model answers instead and this becomes the fallback for when it cannot.
*/

const ENQUIRE = "You can send an enquiry at /enquiry";
const EMAIL = COMPANY.contactEmail;

/** Words that point at one service, most specific first. */
const SERVICE_WORDS: [RegExp, string][] = [
  [/receptionist|answer(ing)? (the )?(phone|calls?)|missed calls?/, "ai-receptionist"],
  [/\bbook(ing|ings)?\b|appointment|diary|reservation/, "booking-systems"],
  [/\bleads?\b|more (customers|clients|enquiries)|find(ing)? customers/, "lead-generation"],
  [/invoic|chas(e|ing) payments?|late payments?/, "invoice-handler"],
  [/\bcrm\b|customer (data|records|database)|spreadsheets?/, "crm-systems"],
  [/web ?sites?|web (design|dev)/, "web-development"],
  [/brand|logo|identity/, "branding"],
  [/social|instagram|tiktok|linkedin|facebook/, "social-media"],
  [/\bseo\b|\bgeo\b|google|search engine|rank/, "seo-geo"],
  [/audit|where (do|should) (i|we) start|what (to|should) .*automate/, "automation-audit"],
  [/integrat|connect|talk to each other|our (tools|systems|software)/, "ai-integration"],
  [/automat|repetitive|admin/, "ai-automation"],
];

function serviceIn(question: string) {
  const hit = SERVICE_WORDS.find(([words]) => words.test(question));
  return hit && SERVICE_SLIDES.find((service) => service.slug === hit[1]);
}

const COMMON = new Set(
  "the and for are can how why you our its not get who was has one all any out new what when where which with your have does that this about from they them will would could should there their into more than just like need want some much many make been being clickworks business".split(" "),
);

/** The article whose title and summary share the most words with the question. */
function articleFor(question: string) {
  const words = question.match(/[a-z]{3,}/g)?.filter((w) => !COMMON.has(w)) ?? [];
  let best: { score: number; slug: string; title: string } | null = null;
  for (const article of ARTICLES) {
    const title = article.title.toLowerCase();
    const excerpt = article.excerpt.toLowerCase();
    const score = words.reduce(
      (sum, w) => sum + (title.includes(w) ? 2 : excerpt.includes(w) ? 1 : 0),
      0,
    );
    if (score >= 3 && score > (best?.score ?? 0)) {
      best = { score, slug: article.slug, title: article.title };
    }
  }
  return best;
}

/* Everything he can say. The voice recordings are made from this list. */
type Service = (typeof SERVICE_SLIDES)[number];

const REPLY = {
  notHuman: `I am not a person. I am Felix, Clickworks' assistant, and I answer from what is on this site. For a person, email ${EMAIL}.`,
  price: (service?: Service) =>
    `We do not publish prices, because it depends on what the work involves. Tell us what you need and we will come back to you. ${ENQUIRE}${service ? `?service=${service.slug}` : ""}`,
  whatsapp: `You can message us on WhatsApp at ${COMPANY.whatsapp}. Or email ${EMAIL}.`,
  person: `To reach a person, message us on WhatsApp at ${COMPANY.whatsapp}, use /enquiry, or email ${EMAIL}. Say when suits you and what you would like to talk about.`,
  howWeWork: `We start by looking at what actually happens in your business now, then pick one job worth handing to software. We automate that with a person still checking the output before it goes out, and move on to the next once it is right. ${ENQUIRE}`,
  whatWeDo: `We are a business automation and AI integration company. We do: ${SERVICE_SLIDES.map((s) => s.label).join(", ")}. Which one are you interested in?`,
  work: `Our projects page is coming soon. In the meantime, have a look at /services.`,
  article: (article: { title: string; slug: string }) =>
    `We have written about this: "${article.title}" at /resources/${article.slug}`,
  service: (service: Service) =>
    `${service.label}: ${service.description} Want to talk it through? ${ENQUIRE}?service=${service.slug}`,
  contact: `Email ${EMAIL}, message us on WhatsApp at ${COMPANY.whatsapp}, or use the form at /enquiry.`,
  address: `Our registered office is ${COMPANY.registeredAddress}.`,
  company: `${COMPANY.legalName}, company number ${COMPANY.registrationNumber}.`,
  portal: "Existing clients can sign in from the Client portal link at the bottom of the page.",
  privacy: "What we collect and why is set out at /privacy.",
  hello: "Hello. Ask me what we do, how we work, or how to get in touch.",
  thanks: `You are welcome. ${ENQUIRE} whenever you are ready.`,
  unknown: `I do not have an answer to that one. ${ENQUIRE} or email ${EMAIL} and a person will reply.`,
};

export function everyAnswer(): string[] {
  const fixed = Object.values(REPLY).filter((r): r is string => typeof r === "string");
  return [
    ...fixed,
    REPLY.price(),
    ...SERVICE_SLIDES.map((service) => REPLY.service(service)),
    ...ARTICLES.map((article) => REPLY.article(article)),
  ];
}

export function answerFromSite(asked: string): string {
  const q = asked.toLowerCase().replace(/[’']/g, "");
  const service = serviceIn(q);

  if (/are you (a |an )?(real|human|bot|ai|person|robot)|who am i (talking|speaking)/.test(q)) {
    return REPLY.notHuman;
  }
  if (/\b(price|prices|pricing|cost|costs|how much|quote|fees?|charges?|rates?|expensive|cheap|budget)\b/.test(q)) {
    return REPLY.price(service);
  }
  if (/whats ?app|phone number|telephone|your number/.test(q)) {
    return REPLY.whatsapp;
  }
  if (/(book|arrange|schedule|have) (a |an )?(call|meeting|demo|chat)|(speak|talk) (to|with) (a|an|some|you|the team)|\b(human|real person|someone)\b|call (you|me)/.test(q)) {
    return REPLY.person;
  }
  if (/how (do|does|would) (you|it|we) work|how you work|see how|your (process|approach)|how (do|would|can) (i|we) (start|get started)|get started/.test(q)) {
    return REPLY.howWeWork;
  }
  if (/what (do|can) (you|clickworks) (do|offer)|services|what you do|help (me|us|my)\b(?!.*(with|to) )/.test(q)) {
    return REPLY.whatWeDo;
  }
  if (/\byour (projects|clients|work)\b|^\W*(projects|clients)\b|portfolio|examples|previous work|who (have|do) you (work|worked)/.test(q)) {
    return REPLY.work;
  }
  const article = articleFor(q);
  if (article && /^\W*(what is|whats|how do|how long|why|should|when should|which)\b/.test(q)) {
    return REPLY.article(article);
  }
  if (service) {
    return REPLY.service(service);
  }
  if (/e-?mail|contact|get in touch|reach you/.test(q)) {
    return REPLY.contact;
  }
  if (/where|address|located|location|based|office/.test(q)) {
    return REPLY.address;
  }
  if (/company number|registered|companies house|legal name/.test(q)) {
    return REPLY.company;
  }
  if (/portal|log ?in|sign ?in|password/.test(q)) {
    return REPLY.portal;
  }
  if (/privacy|gdpr|my data/.test(q)) {
    return REPLY.privacy;
  }
  if (/^\W*(hi|hiya|hello|hey|yo|good (morning|afternoon|evening))\b/.test(q)) {
    return REPLY.hello;
  }
  if (/\b(thanks|thank you|cheers|bye|goodbye)\b/.test(q)) {
    return REPLY.thanks;
  }

  if (article) {
    return REPLY.article(article);
  }
  return REPLY.unknown;
}
