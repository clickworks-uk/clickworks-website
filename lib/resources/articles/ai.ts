import { AUTHOR } from "@/lib/resources/types";
import type { Draft } from "@/lib/resources/articles/automation";

export const AI: Draft[] = [
  {
    slug: "ai-integration-versus-buying-another-ai-tool",
    title: "AI integration, or just another AI tool?",
    excerpt:
      "Buying a tool is easy and it is why most companies now have six of them. The difference between AI bolted on beside your systems and AI built into them.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "AI",
    body: [
      "There is a particular kind of meeting where someone demonstrates an AI tool, everyone agrees it is impressive, and it is bought. Six months later it has three users and nobody can remember what it was for.",
      "The tool was usually fine. The problem is that it sat beside the business rather than inside it.",
      { heading: "What \u201cbolted on\u201d looks like" },
      "A separate login. A separate place to paste things into. A separate output that someone then copies back into the system where the work actually lives.",
      "Every one of those steps is a place where a person has to remember to do something. Adoption dies at the first one. If using the clever new thing is more effort than the old way, people use the old way, and they are right to.",
      { heading: "What integrated means in practice" },
      "Integrated means the AI runs where the work already happens, triggered by something that was going to happen anyway.",
      {
        list: [
          "An enquiry arrives and the summary is already on the record when someone opens it \u2014 nobody asked for it.",
          "A quote is drafted from the job details already in the system, and the person who would have written it now edits it instead.",
          "A call is logged and the follow-up actions appear on the right customer, not in a separate notes app.",
          "The weekly report writes its own first draft from the numbers it already has access to.",
        ],
      },
      "The test is whether anybody has to go somewhere new. If they do, it is a tool. If they do not, it is integration.",
      { heading: "Why this is more work, and worth it" },
      "Buying a tool takes an afternoon. Integration takes longer, because it means connecting to the systems you already run, matching how your business actually describes things, and deciding what happens when the AI gets it wrong.",
      "That last part is the one worth attention. An integrated system needs an answer to \u201cand then what\u201d \u2014 who sees the output before it reaches a customer, how a bad one is caught, how you undo it. A standalone tool pushes that question onto whoever happens to be using it.",
      { heading: "Questions worth asking before you buy anything" },
      {
        list: [
          "Where does the output end up? If the answer is \u201cyou copy it out\u201d, you have bought a tool.",
          "What already triggers it? If the answer is \u201csomeone remembers to open it\u201d, adoption will be poor.",
          "Who checks it before a customer sees it, and how do they stop it?",
          "What happens to your data \u2014 where is it stored, who can see it, and can you get it back?",
          "If you stopped paying next year, what would you have left?",
        ],
      },
      { heading: "The honest version" },
      "Plenty of businesses genuinely do just need a good tool, used well. Integration is worth it when the same information is being moved between systems by hand, when the AI's output needs to land somewhere specific to be useful, or when you want it running without anyone remembering to run it.",
      "If none of those are true yet, buy the tool, use it properly, and come back when the copying starts.",
    ],
  },

  {
    slug: "what-can-ai-actually-do-for-a-small-business",
    title: "What can AI actually do for a small business?",
    excerpt:
      "Past the demos. What language models are genuinely reliable at, what they are not, and how to tell which side of the line a given job falls on.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "AI",
    body: [
      "The demos are not representative. They are chosen because they work. The useful question is which jobs in your business sit on the reliable side of the line.",
      { heading: "What it is genuinely good at" },
      {
        list: [
          "Turning a mess into a shape. A rambling voicemail into a structured note. A long email thread into what was agreed and who owes what.",
          "First drafts of routine writing. A quote covering letter, a follow-up, a job description. Something to edit is faster than a blank page.",
          "Reading things so a person does not have to. Pulling the delivery date out of forty supplier emails and putting it where it belongs.",
          "Answering questions from documents it has been given \u2014 your own policies, your own specifications \u2014 rather than from general knowledge.",
          "Classifying. Is this enquiry about a new job, an existing one, or a complaint? Route it accordingly.",
        ],
      },
      "The pattern: the information is in front of it, and the task is to transform or sort rather than to know.",
      { heading: "What it is not reliable at" },
      {
        list: [
          "Anything where being right matters and the answer is not in front of it. It will produce a confident, plausible, wrong answer, and confidence is not a signal of accuracy.",
          "Arithmetic you care about. It can be wired to a calculator or a database and then it is fine. On its own, do not trust a total.",
          "Your specifics, unless you have given them. It does not know your prices, your lead times or your availability.",
          "Consistency across many runs. Ask the same question twice and the answers will differ in wording and sometimes in substance.",
          "Knowing when it is out of its depth. This is the one that catches people.",
        ],
      },
      { heading: "The line, in one question" },
      "Would a competent new starter get this right given only the information the AI has been given?",
      "If yes, it is probably a good candidate. If the new starter would need to ask someone, or look something up you have not provided, the AI will not ask \u2014 it will guess.",
      { heading: "The practical shape" },
      "Give it the information rather than relying on what it knows. Put a person between its output and your customer wherever the output could embarrass you. Log what it did so you can check.",
      "Nearly every disappointing AI project failed one of those three. Nearly every quietly successful one did all three without making a fuss about it.",
    ],
  },

  {
    slug: "should-ai-reply-to-customers-directly",
    title: "Should AI reply to your customers directly?",
    excerpt:
      "The approval question, and why the answer changes depending on what the message does rather than how good the model is.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "AI",
    body: [
      "At some point someone asks whether the AI can just send the reply rather than drafting it. It is a fair question, the saving is real, and the answer depends less on the model than on what the message actually does.",
      { heading: "Sort messages by what they commit you to" },
      "Three categories, and they want different answers.",
      {
        list: [
          "Says something true that you can check. \u201cYour appointment is Tuesday at ten.\u201d Pulled from the diary, nothing invented. Safe to send unattended.",
          "Says something that shapes expectations. \u201cWe can usually turn that round in a fortnight.\u201d Now it is a soft promise, and if it is wrong you will be held to it.",
          "Commits you. A price, a date, an agreement to do work. Never unattended, however good the model is.",
        ],
      },
      "Most businesses can safely automate the whole of the first category on day one, and most never should automate the third.",
      { heading: "The middle is where judgement lives" },
      "The second category is where the value is and where the care is needed. The right answer is usually: let it draft, make approving fast, and watch the edit rate.",
      "If a person approves fifty drafts without changing a word, that category has earned more autonomy. If they rewrite one in three, it has not, and the drafts need better information rather than more freedom.",
      "That is a measurement, not an opinion, which makes it a much easier conversation to have internally.",
      { heading: "Things that must be true before anything sends itself" },
      {
        list: [
          "It is obvious to the customer that they can reach a person, easily, in one step.",
          "Everything it sent is logged where you can read it later.",
          "There is a switch that stops it, and somebody knows where the switch is.",
          "It never claims to be a human. Asked directly, it says what it is.",
          "It cannot send to the same person repeatedly if something upstream loops.",
        ],
      },
      { heading: "The reputational maths" },
      "The saving from unattended sending is real but modest. The cost of one confidently wrong message to a good customer is not modest, and it is the kind of thing people tell other people about.",
      "Which is why the sensible shape is to start with drafts everywhere, and let each category earn its way out of approval on evidence. Businesses that go the other way \u2014 everything automatic, pulling back after an incident \u2014 pay for the lesson in public.",
    ],
  },

  {
    slug: "how-to-stop-ai-making-things-up",
    title: "How do you stop AI making things up?",
    excerpt:
      "Why models invent answers, why \u201cdo not make things up\u201d in the prompt does not fix it, and the three things that actually reduce it.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "AI",
    body: [
      "A language model will give you a fluent, confident, completely invented answer and show no sign that anything is different from when it is right. For a business putting one in front of customers, this is the central problem.",
      "It cannot be eliminated. It can be reduced a long way, and the things that work are structural rather than verbal.",
      { heading: "Why it happens" },
      "The model is producing the most plausible continuation of the text so far. Plausible and true overlap most of the time, which is what makes it useful, and they come apart exactly where you have not given it the facts.",
      "So it invents most where your business is most specific \u2014 your prices, your lead times, your policies. The things a customer most wants to know are the things it is least equipped to answer.",
      { heading: "What does not work" },
      "Telling it not to. \u201cDo not make anything up\u201d in the instructions helps slightly and fails exactly when it matters, because the model does not know it is inventing.",
      "Asking it whether it is sure. It will often say yes. Confidence is generated the same way the answer is.",
      { heading: "What does" },
      {
        list: [
          "Give it the facts, in the request. Not training, not fine-tuning \u2014 the actual current information, fetched from your system and handed over with the question. A model answering from a document in front of it is far more reliable than one answering from memory.",
          "Make not knowing an acceptable answer. If the instructions say that pointing someone at a human is a good outcome rather than a failure, you get a lot more of it. Most prompts imply the opposite.",
          "Remove the categories it cannot be right about. If your prices are not published, the correct behaviour is to say pricing depends on the work and offer the enquiry form. That is a rule, not a hope.",
        ],
      },
      { heading: "Then assume it will happen anyway" },
      "Keep a person between the output and anything that commits you. Log what it said so a wrong answer can be found and corrected rather than discovered months later. Give customers an obvious route to a human.",
      "The businesses that get caught out are the ones that treated accuracy as a prompt-writing problem. The ones that do not are the ones that designed for being wrong occasionally, and made that cheap.",
    ],
  },

  {
    slug: "ai-and-your-customer-data",
    title: "What happens to your customer data when you use AI?",
    excerpt:
      "The questions worth asking a supplier, what UK GDPR expects of you, and the difference between a model being trained on your data and merely seeing it.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "AI",
    body: [
      "If you put a customer's details into an AI tool, you have shared personal data with a third party. That is a thing UK GDPR has opinions about, and \u201cthe tool was free\u201d is not one of the defences.",
      "None of this makes AI unusable. It makes a few questions worth asking before you start rather than after.",
      { heading: "Trained on, versus seen by" },
      "Two different things, routinely confused.",
      "A model *seeing* your data means it was sent to a provider, processed, and an answer came back. A model being *trained* on it means your data may influence what the model says to other people later.",
      "Most business and paid API tiers do not train on your inputs by default; many free consumer tiers do. The policy is written down, it differs by provider and by plan, and it is the single most important thing to check.",
      { heading: "Questions to ask a supplier" },
      {
        list: [
          "Do you train on our data? Where does it say so in writing?",
          "How long do you keep what we send, and can retention be turned off?",
          "Which country is it processed in, and who are your sub-processors?",
          "Will you sign a data processing agreement?",
          "If a customer asks us to delete their data, what do we have to do on your side?",
        ],
      },
      "A supplier who cannot answer these quickly is telling you something.",
      { heading: "What is on you rather than them" },
      "Your privacy notice should say that you use AI tools and what for. People are entitled to know.",
      "Send the minimum. A model summarising a complaint rarely needs the customer's full address and date of birth attached. Strip what is not needed before it leaves your systems.",
      "Keep special category data \u2014 health, ethnicity, anything of that kind \u2014 out unless you have deliberately taken advice. The rules are stricter and the consequences of getting it wrong are not proportionate to the convenience.",
      { heading: "The practical position" },
      "For most small businesses: use a paid tier with a clear no-training policy, sign the agreement, send only what the task needs, say so in your privacy notice, and keep a note of which tools touch customer data.",
      "That is an afternoon's work and it is the difference between a defensible position and an awkward one.",
    ],
  },
];
