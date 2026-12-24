/*
  Puts realistic spoken questions to Felix's free answers and lists any he
  gets wrong. Run with: npx tsx scripts/felix-check.ts

  Each case is the question, what kind of answer it should get, and what was
  said before it in the same conversation.
*/
import { answerFromSite } from "../lib/felix-answers";
import { SERVICE_SLIDES } from "../lib/content";
import { MARKETING_NOTES } from "../lib/felix-marketing";

type Case = [question: string, want: string, earlier?: string[]];

const CASES: Case[] = [
  // what the company is and does
  ["what do you do", "services"],
  ["what is it that you guys do", "services"],
  ["so what does clickworks actually do", "services"],
  ["tell me about your company", "services"],
  ["what can you do for me", "services"],
  ["how can you help my business", "services"],
  ["do you do AI stuff", "services"],
  // problems described in everyday words
  ["i keep missing calls when im on a job", "ai-receptionist"],
  ["can something answer the phone for me", "ai-receptionist"],
  ["i need help with appointments", "booking-systems"],
  ["people keep not turning up, can you send reminders", "booking-systems"],
  ["i want more customers", "lead-generation"],
  ["how can i get new clients", "lead-generation"],
  ["my clients keep paying late", "invoice-handler"],
  ["can you sort out my invoices", "invoice-handler"],
  ["everything is in spreadsheets and its a mess", "crm-systems"],
  ["i need a new website", "web-development"],
  ["can you design me a logo", "branding"],
  ["can you post on instagram for us", "social-media"],
  ["i want to show up on google", "seo-geo"],
  ["can you connect xero to our other software", "ai-integration"],
  ["im drowning in admin", "ai-automation"],
  ["i spend all day replying to emails", "ai-automation"],
  ["im not sure what we should automate", "automation-audit"],
  ["can you do my marketing", "marketing"],
  ["do you build apps", "software"],
  // money and time
  ["how much is it", "price"],
  ["whats the damage price wise", "price"],
  ["is it free", "price"],
  ["how long does it take", "timeline"],
  ["how quickly could you get it done", "timeline"],
  // reaching a person
  ["whats your number", "whatsapp"],
  ["can i whatsapp you", "whatsapp"],
  ["can i speak to someone", "person"],
  ["id like to book a call", "person"],
  ["can somebody ring me back", "person"],
  ["what is your email address", "contact"],
  ["how do i get in touch", "contact"],
  ["where are you based", "address"],
  // about working together
  ["how do you work", "process"],
  ["how does it all work", "process"],
  ["how do we get started", "process"],
  ["do you work with small businesses", "fit"],
  ["i run a cafe can you help", "fit"],
  ["have you got any examples of your work", "work"],
  // chat
  ["are you a real person", "not-human"],
  ["who are you", "who"],
  ["how are you", "fine"],
  ["hello", "hello"],
  ["thanks a lot", "thanks"],
  ["what is geo", "article:what-is-geo-generative-engine-optimisation"],
  ["flibbertigibbet", "unknown"],
  ["what sort of things do you help with", "services"],
  ["could you tell me what your business is about", "services"],
  ["i never get round to answering my messages", "ai-automation"],
  ["we lose customers because nobody picks up", "ai-receptionist"],
  ["chasing people for money takes forever", "invoice-handler"],
  ["nobody can find us online", "seo-geo"],
  ["can i talk to the owner", "person"],
  ["are you free for a chat tomorrow", "person"],
  ["what do you do with my data", "privacy"],
  ["what happens to my information", "privacy"],
  ["who runs clickworks", "founder"],
  ["do you only work in london", "fit"],
  ["what was that number again", "whatsapp"],
  ["not sure really", "no"],
  ["that sounds good", "go"],
  ["can you repeat that", "whatsapp", ["whats your number"]],
  // marketing, answered from the articles
  ["does geo replace seo", "article:what-is-geo-generative-engine-optimisation"],
  ["how long does seo take", "article:how-long-does-seo-take"],
  ["what should i measure in marketing", "article:what-to-measure-in-marketing"],
  ["are social media followers worth tracking", "article:what-to-measure-in-marketing"],
  ["why do my enquiries go cold", "article:why-your-enquiries-go-cold"],
  ["how quickly should i respond to a new enquiry", "article:how-fast-should-you-reply-to-an-enquiry"],
  ["how do i get chatgpt to quote my website", "article:content-that-ai-assistants-quote"],
  // the other articles
  ["which task should i automate first", "article:which-task-to-automate-first"],
  ["why do automation projects fail", "article:why-automation-projects-stall"],
  ["how do i stop ai making things up", "article:how-to-stop-ai-making-things-up"],
  ["should ai reply to my customers", "article:should-ai-reply-to-customers-directly"],
  ["when should i stop using a spreadsheet", "article:when-to-replace-a-spreadsheet"],
  ["what is an api", "article:what-is-an-api-in-plain-english"],
  ["how do i choose a crm", "article:choosing-a-crm-for-a-small-uk-business"],
  ["what happens to my data if a supplier goes bust", "article:what-happens-to-your-data-if-a-supplier-disappears"],
  // marketing basics
  ["what is seo", "note"],
  ["what is ppc", "note"],
  ["should i run google ads", "note"],
  ["what is a good conversion rate", "note"],
  ["how often should i post on instagram", "note"],
  ["any tips for email marketing", "note"],
  ["what is a sales funnel", "note"],
  ["how do i get more reviews", "note"],
  ["how can i improve my marketing", "note"],
  ["how do i show up on google maps", "note"],
  ["whats geo", "article:what-is-geo-generative-engine-optimisation"],
  ["is seo dead", "note"],
  ["how can i rank higher", "note"],
  ["why does nobody reply after i send a quote", "article:why-your-enquiries-go-cold"],
  ["do bounce rates matter", "note"],
  ["how do i know where my customers heard about us", "note"],
  ["how do i stop losing leads", "note"],
  ["what is a crm", "note"],
  ["is my data safe if i use chatgpt", "note"],
  ["what happens to my customer data when i use ai", "article:ai-and-your-customer-data"],
  ["who won the football", "unknown"],
  ["how do i make a cake", "unknown"],
  // follow-ups lean on what was just said
  ["how much is that", "price:ai-receptionist", ["tell me about the ai receptionist"]],
  ["and how does it work", "explain:booking-systems", ["i need a booking system"]],
  ["yes please", "go:invoice-handler", ["can you sort my invoices"]],
  ["tell me more", "go:web-development", ["i need a website"]],
  ["no thanks", "no", ["i need a website"]],
  ["yes please", "go:ai-receptionist", ["i keep missing calls", "how much is that", "and how does it work"]],
  ["how long would that take", "timeline", ["i need a website"]],
];

const OPENINGS: [string, string][] = [
  ["I am not a person", "not-human"],
  ["I am Felix", "who"],
  ["All good", "fine"],
  ["We do not publish prices", "price"],
  ["That depends on the job", "timeline"],
  ["You can message us on WhatsApp", "whatsapp"],
  ["To reach a person", "person"],
  ["We start by looking", "process"],
  ["We are a business automation", "services"],
  ["Our projects page", "work"],
  ["For marketing", "marketing"],
  ["Tell us what you need it to do", "software"],
  ["Tell us what your business does", "fit"],
  ["Email info", "contact"],
  ["What we collect", "privacy"],
  ["You can read why Clickworks exists", "founder"],
  ["Our registered office", "address"],
  ["Hello", "hello"],
  ["You are welcome", "thanks"],
  ["No problem", "no"],
  ["Great", "go"],
];

function kind(answer: string, earlier: string[]): string {
  const read = answer.match(/\/resources\/([\w-]+)$/)?.[1];
  if (read) return `article:${read}`;
  if (MARKETING_NOTES.some((note) => note.answer === answer)) return "note";
  const service = SERVICE_SLIDES.find((s) => answer.includes(`?service=${s.slug}`));
  const found = OPENINGS.find(([start]) => answer.startsWith(start))?.[1];
  if (found === "price" || found === "go") {
    return earlier.length && service ? `${found}:${service.slug}` : found;
  }
  const described = SERVICE_SLIDES.find((s) => answer.startsWith(s.description));
  if (described) return `explain:${described.slug}`;
  const named = SERVICE_SLIDES.find((s) => answer.startsWith(`${s.label}:`));
  return found ?? named?.slug ?? "unknown";
}

let wrong = 0;
for (const [question, want, earlier = []] of CASES) {
  const got = kind(answerFromSite(question, earlier), earlier);
  if (got !== want) {
    wrong++;
    console.log(`"${question}" wanted ${want}, got ${got}`);
  }
}
console.log(`${CASES.length - wrong} of ${CASES.length} right`);
process.exit(wrong ? 1 : 0);
