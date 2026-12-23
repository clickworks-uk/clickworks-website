import { COMPANY } from "@/lib/company";
import { SERVICE_SLIDES } from "@/lib/content";
import { everyQuote, fromArticles } from "@/lib/felix-knowledge";
import { MARKETING_NOTES } from "@/lib/felix-marketing";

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
  [/receptionist|answer(s|ing)? (the |my |our )?(phones?|calls?)|miss(ed|ing)? (the |my |our )?(phone )?calls?|pick(ing)? up the phone|(nobody|no ?one) (picks?|is picking|answers)/, "ai-receptionist"],
  [/\bbook(ing|ings)?\b|appointment|diary|reservation|no ?shows?\b|not turn(ing)? up/, "booking-systems"],
  [/\bleads?\b|(more|new) (customers|clients|enquiries|business|sales)|(find|get)(ing)? (customers|clients)/, "lead-generation"],
  [/invoic|chas(e|ing) payments?|late payments?|pay(s|ing)? (me |us )?late|unpaid|get(ting)? paid|owes? (me|us)\b|chasing .*(money|payment)/, "invoice-handler"],
  [/\bcrm\b|customer (data|records|database)|spreadsheets?/, "crm-systems"],
  [/web ?sites?|web (design|dev)/, "web-development"],
  [/brand|logo|identity/, "branding"],
  [/social|instagram|tiktok|linkedin|facebook/, "social-media"],
  [/\bseo\b|\bgeo\b|google|search engine|\brank|(find|found) (us |me )?online/, "seo-geo"],
  [/audit|where (do|should) (i|we) start|(what|where)\b.*\b(should|to) automate|what (we|i) should automate|not sure what.*automat/, "automation-audit"],
  [/integrat|connect|talk to each other|our (tools|systems|software)/, "ai-integration"],
  [/automat|repetitive|admin|paperwork|data entry|manual(ly)?\b|by hand|inbox|(repl\w+|answering) (to )?(\w+ )?e-?mails?|too many e-?mails?|(answering|reply(ing)? to) (my |our |all )?(the )?messages/, "ai-automation"],
];

function serviceIn(question: string) {
  const hit = SERVICE_WORDS.find(([words]) => words.test(question));
  return hit && SERVICE_SLIDES.find((service) => service.slug === hit[1]);
}

/** A question looking for advice or an explanation, not asking us to do something. */
function wantsAdvice(q: string): boolean {
  return (
    /^\W*(so |and |ok |but )?(what|whats|why|how|when|should|which|does|is|are|do (i|we)|can (i|we)|any|tips|advice|explain|tell me)\b/.test(q) ||
    /\b(tips|advice|how to)\b/.test(q)
  ) && !/\b(can|could|do|will|would|are) you\b|\b(do|does|is) (your|clickworks)\b|\babout (you|your|yourselves|clickworks)\b|(happens to|do with) my (data|information|details)\W*$/.test(q);
}

const noteFor = (q: string) => MARKETING_NOTES.find((note) => note.about.test(q))?.answer;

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
  who: `I am Felix, the AI assistant for Clickworks. Ask me what we do, how we work, or how to get in touch.`,
  fine: "All good, thank you. Ask me what we do, how we work, or how to get in touch.",
  no: "No problem. Ask me anything else whenever you like.",
  go: (service?: Service) =>
    `Great. Send an enquiry at /enquiry${service ? `?service=${service.slug}` : ""} and a person will reply.`,
  timeline: (service?: Service) =>
    `That depends on the job. Tell us what you need and we will come back to you. ${ENQUIRE}${service ? `?service=${service.slug}` : ""}`,
  explain: (service: Service) =>
    `${service.description} Want to talk it through? ${ENQUIRE}?service=${service.slug}`,
  marketing: `For marketing we do ${["social-media", "seo-geo", "branding", "lead-generation"].map((slug) => SERVICE_SLIDES.find((s) => s.slug === slug)?.label).join(", ")}. Which one are you after?`,
  software: `Tell us what you need it to do and we will tell you whether we are the right fit. ${ENQUIRE}`,
  founder: "You can read why Clickworks exists on our about page, at /about.",
  fit: `Tell us what your business does and what is taking your time, and we will tell you whether we are the right fit. ${ENQUIRE}`,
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
    REPLY.go(),
    REPLY.timeline(),
    ...SERVICE_SLIDES.map((service) => REPLY.service(service)),
    ...SERVICE_SLIDES.map((service) => REPLY.explain(service)),
    ...MARKETING_NOTES.map((note) => note.answer),
    ...everyQuote(),
  ];
}

/**
 * Felix's answer to a question. `earlier` is what the visitor said before it,
 * oldest first, so that "how much is that?" knows what "that" is.
 */
export function answerFromSite(asked: string, earlier: string[] = []): string {
  const clean = (text: string) => text.toLowerCase().replace(/[’']/g, "");
  const q = clean(asked);
  const service = serviceIn(q);
  // The service last talked about, looking back over the last few questions.
  const before = earlier.slice(-4).reverse().map((text) => serviceIn(clean(text))).find(Boolean);
  const topic = service ?? before;

  if (/are you (a |an )?(real|human|bot|ai|person|robot)|who am i (talking|speaking)/.test(q)) {
    return REPLY.notHuman;
  }
  if (/who (are|r) you\b|whats your name|what is your name|who is felix/.test(q)) {
    return REPLY.who;
  }
  if (/how (are|r) (you|u)( doing| today)?\W*$|hows it going|how you doing|you (alright|ok|okay)\W*$/.test(q)) {
    return REPLY.fine;
  }
  // "Sorry, say that again?"
  const last = earlier.at(-1);
  if (last && /repeat that|say (that|it) again|come again|pardon|what did you say|^\W*(sorry )?what was that\W*$/.test(q)) {
    return answerFromSite(last, earlier.slice(0, -1));
  }
  // Short replies to whatever he last said.
  if (/^\W*(no|nope|nah|not now|not really|im good|(im )?not sure)( thanks| thank you| really| yet)?\W*$/.test(q)) {
    return REPLY.no;
  }
  if (/^\W*(yes|yeah|yep|yea|sure|ok|okay|go on|go ahead|(that )?sounds (good|great)|tell me more)( (please|then|thanks))*\W*$/.test(q)) {
    return before || !q.includes("more") ? REPLY.go(before) : REPLY.whatWeDo;
  }
  // A request for advice, which what he has read may answer.
  const advice = wantsAdvice(q) && !/how (do|does|would) (you|it|we|this|that)( all)? work|how you work|(start|get started)\W*$|what happens (next|first)/.test(q);
  if (!/have you been/.test(q) && !(advice && fromArticles(q)) && /how long|how quick|how soon|how fast|turn ?around|time ?scale|time ?frame|how much time|when (can|could) you/.test(q)) {
    return REPLY.timeline(topic);
  }
  if (/\b(price|prices|pricing|cost|costs|how much|fees?|charges?|your rates?|(get|have|give me|want|need) (a |an )?(free )?quote|your quote|free quote|quote (me|us|for)|(day|hourly) rates?|expensive|cheap|budget)\b|\b(is (it|this|that)|for) free\b|do you charge|(do|would|will) (i|we) (have to )?pay/.test(q)) {
    return REPLY.price(topic);
  }
  if (/whats ?app|phone number|telephone|(your|the|that) number\b|number again/.test(q)) {
    return REPLY.whatsapp;
  }
  if (/(book|arrange|schedule|have|set up) (a |an )?(call|meeting|demo|chat)\b|(speak|talk|chat) (to|with) (a |an )?(some(one|body)|human|person|you\b|the team|team)|\bhuman\b|real person|(ring|call|phone) (me|us|you)\b|the (owner|boss|founder)|(free|available) for a (chat|call)/.test(q)) {
    return REPLY.person;
  }
  if (/your e-?mail|e-?mail (address|you)\b|contact|get in touch|reach you|^\W*e-?mail\W*$/.test(q)) {
    return REPLY.contact;
  }
  if (/privacy|gdpr|my (data|information|details)\b|recording (me|this)/.test(q) && !/contact details|\bai\b|chatgpt|supplier/.test(q)) {
    return REPLY.privacy;
  }
  if (/who (runs|owns|founded|started|is behind)\b/.test(q)) {
    return REPLY.founder;
  }
  // "How does that work?" straight after talking about one service.
  if (!service && before && /how (does|would|will) (it|that|this)( all)? work|what does (it|that|this) (do|involve)|tell me about (it|that|this)/.test(q)) {
    return REPLY.explain(before);
  }
  if (/how (do|does|would) (you|it|we|this|that)( all)? work|how you work|see how|your (process|approach)|how (do|would|can) (i|we) (start|get started)|get started|what happens (next|first)/.test(q)) {
    return REPLY.howWeWork;
  }
  if (!service && /what (is it (that )?)?(you guys|you|clickworks) (actually )?do\b|what (do|does|can) (you guys|you|clickworks) (actually )?(do|offer)|services|what you (guys )?do|what (sort|kind) of (things?|work)|your business is about|tell me about (your (company|business)|clickworks|you\b|yourselves)|do you do ai( stuff| things| work)?\W*$|help (me|us|my)\b(?!.*(with|to) )/.test(q)) {
    return REPLY.whatWeDo;
  }
  if (/\byour (projects|clients|work)\b|^\W*(projects|clients)\b|portfolio|examples|previous work|who (have|do) you (work|worked)/.test(q)) {
    return REPLY.work;
  }
  // Questions about us are dealt with above; this is everything he has read.
  if (advice) {
    const note = noteFor(q);
    // Something an article covers properly beats the short note on it.
    const read = fromArticles(q);
    const money = /\b(price|prices|pricing|cost|costs|how much|fees?|charges?)\b|(get|have|give me|want|need) (a |an )?(free )?quote|your quote|free quote|quote (me|us|for)/.test(q);
    if (!money && (note || read)) return (read?.strong ? read.answer : (note ?? read?.answer)) as string;
  }
  if (service) {
    return REPLY.service(service);
  }
  if (/marketing|advertis|\bads?\b/.test(q)) {
    return REPLY.marketing;
  }
  if (/\bapps?\b|software|chat ?bot/.test(q)) {
    return REPLY.software;
  }
  if (/do you work (with|for)|small business|sole trader|start ?up|\bi (run|own|have) (a|an)\b|(can|could) you help|(only )?work in |do you cover|outside london/.test(q)) {
    return REPLY.fit;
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
  if (/^\W*(hi|hiya|hello|hey|yo|good (morning|afternoon|evening))\b/.test(q)) {
    return REPLY.hello;
  }
  if (/\b(thanks|thank you|cheers|bye|goodbye)\b/.test(q)) {
    return REPLY.thanks;
  }

  // Anything else the articles or the notes can speak to.
  return fromArticles(q)?.answer ?? noteFor(q) ?? REPLY.unknown;
}
