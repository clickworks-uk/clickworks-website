import { AUTHOR } from "@/lib/resources/types";
import type { Draft } from "@/lib/resources/articles/automation";

export const SYSTEMS: Draft[] = [
  {
    slug: "choosing-a-crm-for-a-small-uk-business",
    title: "Choosing a CRM for a small UK business",
    excerpt:
      "The feature list is rarely the problem. A CRM fails because nobody fills it in \u2014 so the question is which one your team will actually use.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "Systems",
    body: [
      "Nearly every small business that has abandoned a CRM abandoned it for the same reason. Not price, not features: nobody kept it up to date, so it stopped being true, and once it is not true nobody trusts it, and once nobody trusts it nobody updates it.",
      "That means the selection question is not \u201cwhich has the most features\u201d. It is \u201cwhich one will still be accurate in six months\u201d.",
      { heading: "Work out what you need it to answer" },
      "Before looking at any product, write down the questions you want to answer instantly. Something like:",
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
      "The second thing: does it fill itself in? A CRM where the website enquiry arrives as a record on its own, with the email thread attached, starts accurate and stays accurate.",
      { heading: "Things specific to the UK" },
      {
        list: [
          "UK GDPR applies to everything in there. Know where the data is stored, who the sub-processors are, and how to delete a person's record properly when they ask.",
          "Check it handles your dates, your currency and your addresses without a fight. Software written for a single overseas market often does not.",
          "If it will touch invoicing, check how it sits with Making Tax Digital and with whatever your accountant uses. The integration you need is usually to the accounts package, not to the CRM's own billing module.",
          "Support hours in your time zone matter more than people expect, on the day something breaks.",
        ],
      },
      { heading: "Migration is the expensive part" },
      "Whatever you move from, the data will be messier than you think. Duplicates, people who have left, companies that have been renamed.",
      "Clean it before it goes in, not after. A fresh CRM filled with old mess is a new place to not trust. And keep the old thing readable for a while \u2014 not running, just readable.",
      { heading: "A reasonable way to choose" },
      "Shortlist two or three. Put the same ten real records into each, with real messiness. Have the people who will actually use it log a call in each one and tell you which they would rather do fifty times.",
      "That exercise takes a day and is a better predictor than any amount of comparison reading.",
      { heading: "When the answer is not a CRM" },
      "If the real problem is that three systems do not talk to each other, a fourth system will not fix it. A CRM earns its place when there are enough people and enough enquiries that nobody can hold it in their head. Before that, it is overhead.",
    ],
  },

  {
    slug: "when-to-replace-a-spreadsheet",
    title: "When should you stop running the business on a spreadsheet?",
    excerpt:
      "Spreadsheets are underrated and most businesses move off them too early. The specific signals that say it is genuinely time.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Systems",
    body: [
      "Spreadsheets get sneered at by people selling something else. They are free, everyone can use one, they change shape in seconds, and a great many profitable businesses run on them for years.",
      "They do have a point where they stop working, and it is worth knowing what that looks like rather than moving because somebody said you should.",
      { heading: "Signals it is time" },
      {
        list: [
          "More than one person needs to change it at once, and you have started emailing versions around. The moment \u201cfinal_v3_JS.xlsx\u201d exists, the spreadsheet has stopped being the record.",
          "You cannot tell who changed something or when. For anything involving money or commitments, this matters more than it seems until the first disagreement.",
          "The same data is in two sheets and they disagree. This is always true eventually and is the clearest signal of all.",
          "You need it to do something on its own \u2014 send a reminder, flag an overdue item. Spreadsheets wait to be opened.",
          "Someone outside the business needs to see part of it but not all of it.",
          "It has become slow, or one person is the only one who understands the formulas. Both are risks with a name attached.",
        ],
      },
      { heading: "Signals it is not" },
      "It looks unprofessional. It is not visible to customers; nobody cares.",
      "A supplier said so. They would.",
      "It is \u201conly\u201d a spreadsheet, but it answers every question you have quickly and one person maintains it happily. That is a working system.",
      { heading: "The honest cost of moving" },
      "A real system is a subscription, a migration, training, and a period where things are slower before they are faster. That is worth it when the signals above are genuinely present and not worth it when they are not.",
      "Businesses that move too early end up with an expensive tool used as a worse spreadsheet, usually because the tool enforces a process they do not actually follow.",
      { heading: "The middle option people forget" },
      "You do not have to jump to a full platform. A shared database with a decent interface, or a spreadsheet moved somewhere with proper permissions and revision history, solves the multi-user and audit problems without the migration.",
      "Half the time the problem is not the spreadsheet. It is that the spreadsheet is on somebody's laptop.",
    ],
  },

  {
    slug: "how-to-connect-two-systems",
    title: "How do you get two systems to talk to each other?",
    excerpt:
      "The options in order of cost, what to check before you promise anyone it is possible, and the question that decides the whole job.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Systems",
    body: [
      "Almost every automation request in a small business turns out to be this one. The booking system and the accounts package. The website and the CRM. Two things that each work fine and know nothing about each other.",
      { heading: "The options, cheapest first" },
      {
        list: [
          "A built-in integration. Check first, always. Many pairs of popular tools already connect, and somebody else maintaining it is worth a great deal.",
          "A connector platform. Tools that sit between systems and pass data across on a trigger. Quick to set up, priced per run, and perfectly good for modest volumes.",
          "A direct connection, written for you. Both systems expose an interface and something talks to both. More work up front, no per-run cost, and it does exactly what you need rather than nearly.",
          "Scraping or robotic automation \u2014 software driving the screen as a person would. The last resort, used when a system has no interface at all. Fragile: it breaks when the supplier moves a button.",
        ],
      },
      "Most small business integrations should be one of the first two. Reach for the third when the second gets expensive or cannot express what you need.",
      { heading: "The question that decides the job" },
      "Do both systems agree on what a customer is?",
      "If one keys everything on email address and the other on an account number, and the two lists have drifted apart, then the integration is the easy half. Reconciling the records is the work, and it is mostly a decision about which system is the authority \u2014 which is a business decision, not a technical one.",
      "Settle that before anyone writes anything. Projects that skip it produce two systems confidently disagreeing, faster than before.",
      { heading: "Check before promising" },
      {
        list: [
          "Does each system have a documented interface, and does your plan include access to it? Some suppliers reserve it for higher tiers.",
          "Are there limits on how often you can call it?",
          "Which direction does data need to flow? One way is much simpler than two, and two-way means deciding who wins when both change.",
          "How will you know when it breaks? Something will change upstream eventually.",
        ],
      },
      { heading: "Start with one direction and one record type" },
      "New enquiries flowing from the website into the CRM, and nothing else. Get that solid and trusted, then add the next thing.",
      "Integrations that try to synchronise everything in both directions from day one are the ones that end up switched off.",
    ],
  },

  {
    slug: "what-is-an-api-in-plain-english",
    title: "What is an API, in plain English?",
    excerpt:
      "The word turns up in every quote for integration work. What it actually means, why it matters commercially, and what to ask a supplier.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Systems",
    body: [
      "An API is the door a piece of software leaves open for other software to come in through. That is the whole concept.",
      "A person uses a booking system by opening it and clicking. Another program uses it through the API: it asks, in a format the system understands, \u201cwhat bookings are there on Tuesday\u201d, and gets a structured answer back.",
      { heading: "Why it matters to you commercially" },
      "A system with a good API can be connected to the rest of your business. One without is an island, and everything in it has to be moved by a person copying and pasting.",
      "This is why \u201cdoes it have an API\u201d belongs on your checklist when choosing software, well before you need one. It is the difference between a tool you can build around later and a tool you will be re-keying out of for years.",
      { heading: "What to ask a supplier" },
      {
        list: [
          "Is there an API, and is it included on our plan? Some suppliers restrict it to higher tiers, which turns a cheap tool into an expensive one the moment you need to connect it.",
          "Is it documented publicly? If you cannot read the documentation before buying, that tells you something about how seriously it is maintained.",
          "What are the rate limits \u2014 how many requests can we make per minute or per day?",
          "Can it tell us when something happens, or do we have to keep asking? The first is a webhook and is much better: your system is told the moment a booking is made, rather than checking every five minutes.",
          "How do you handle changes to it, and how much notice do we get?",
        ],
      },
      { heading: "Read-only versus write" },
      "Some APIs let you read data but not change anything. That is enough for reporting and dashboards, and not enough for automation that has to create a record or update a status.",
      "Worth checking which you are getting, because the two are often described with the same word in a sales conversation.",
      { heading: "What it is not" },
      "An API is not an integration. It is the possibility of one. Somebody still has to decide what should flow where, handle the cases where the two systems disagree, and keep the thing running when the supplier changes something.",
      "When a quote for integration work looks higher than you expected, that gap is usually where the money is going, and it is the part that determines whether the thing still works in a year.",
    ],
  },

  {
    slug: "what-happens-to-your-data-if-a-supplier-disappears",
    title: "What happens to your data if a supplier disappears?",
    excerpt:
      "Every system you adopt is a dependency. How to check you could leave, before you are in a position where you cannot.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Systems",
    body: [
      "Software companies get acquired, change their pricing, discontinue products and occasionally stop existing. Your customer list, your job history and your invoices are inside some of them.",
      "This is not an argument against using them. It is an argument for checking, once, that leaving is possible \u2014 at the point when you have the most leverage, which is before you have signed.",
      { heading: "The export test" },
      "Before you commit, export everything and look at what comes out.",
      {
        list: [
          "Is it a real, structured file you could load somewhere else \u2014 or a PDF, which is a picture of your data?",
          "Does it include everything, or only the headline records? Notes, attachments and history are usually what is missing, and usually what you would miss.",
          "Can you run the export yourself, whenever you like, without asking?",
          "How long does it take? A supplier who needs ten working days to hand over your data is telling you how an exit would go.",
        ],
      },
      "Do this during the trial. A supplier confident in their product does not mind; one who makes it difficult has answered a different question.",
      { heading: "What to keep outside" },
      "Some things should not live only in one supplier's system: your customer contact list, the record of what you have invoiced, and anything you are legally required to retain.",
      "A regular export to somewhere you control is cheap insurance. Automating that export is one of the easiest and least glamorous automations there is, and one of the few that pays off precisely when everything else has gone wrong.",
      { heading: "Read the two clauses that matter" },
      "What happens to your data if you stop paying \u2014 is it deleted immediately, held for a grace period, or kept indefinitely? And can the supplier change the price or the terms at will, with what notice?",
      "Neither is usually negotiable for a small customer. Both are worth knowing before rather than after.",
      { heading: "The proportionate version" },
      "You do not need a disaster recovery plan for your appointment reminders. You do need to know that the information you could not rebuild \u2014 who your customers are and what you have done for them \u2014 exists somewhere other than inside one company's platform.",
      "That is a half-day of work, once, and it is the difference between changing supplier being an inconvenience and being a crisis.",
    ],
  },
];
