import { AUTHOR, type Article } from "@/lib/resources/types";

/** Reading time is worked out from the body, so it cannot drift. */
export type Draft = Omit<Article, "minutes">;

export const AUTOMATION: Draft[] = [
  {
    slug: "what-can-a-small-business-actually-automate",
    title: "What can a small business actually automate?",
    excerpt:
      "Not everything, and not the part you are probably thinking of. A plain test for what is worth handing to software, and the jobs that usually pay for themselves first.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "Automation",
    body: [
      "Most conversations about automation start in the wrong place: with a tool somebody saw, rather than with a job somebody is sick of doing. That is why so many of them end with a subscription nobody uses.",
      "The useful question is narrower. Not \u201cwhat could AI do for us\u201d, but \u201cwhich of the things we do every week is the same every week\u201d. That list is usually shorter than people expect, and more valuable than they expect.",
      { heading: "The test" },
      "A job is a good candidate for automation when three things are true at once:",
      {
        list: [
          "It happens repeatedly. Once a quarter is rarely worth the build; several times a week almost always is.",
          "The rules are stable. You could write the steps on a card and hand it to a new starter, and they would get it right most of the time.",
          "The information it needs already exists somewhere \u2014 in your inbox, your spreadsheet, your booking system \u2014 rather than living only in somebody's head.",
        ],
      },
      "If all three hold, software can do it. If the third one fails, the automation project is really a data project first, and pretending otherwise is how these things stall.",
      { heading: "Where it usually pays first" },
      "In a small business, the same handful of jobs tend to come up, whatever the trade.",
      {
        list: [
          "Getting an enquiry into the system. Someone fills in a form or sends an email, and a person re-types it into a CRM or a spreadsheet. This is pure copying, and copying is what computers are for.",
          "The follow-up nobody got round to. A quote went out, nothing came back, and chasing it is somebody's fourth priority.",
          "Booking and reminders. Confirmations, the day-before nudge, the rebooking prompt. Missed appointments are a cost that is almost entirely preventable.",
          "Invoicing and chasing payment. Raising the invoice from the job, sending it, and a polite sequence when it goes past due.",
          "Moving data between systems. The quoting tool that does not talk to the accounts package, so someone keys the same numbers in twice.",
          "The weekly report. Pulling the same numbers from the same places into the same format, every Monday.",
        ],
      },
      "None of these are glamorous. That is rather the point: the work that is boring enough to automate is the work that is boring to do.",
      { heading: "What to leave alone" },
      "Anything where the judgement is the job \u2014 pricing an unusual piece of work, deciding whether to take a difficult client, handling a complaint that has gone wrong. You can automate the admin around those decisions without automating the decision.",
      "Anything that is different every time. If the rules change with each case, you are not writing an automation, you are writing a very expensive set of exceptions.",
      "And anything where the customer would be worse off for it. A business that automates its way out of ever speaking to anyone has saved money and lost the thing people were paying for.",
      { heading: "Where to start" },
      "Pick one job. Preferably one that annoys somebody specific, because they will tell you honestly whether it worked.",
      "Automate it so that a person still sees the result before it goes out \u2014 a draft they approve rather than a message that sends itself. Live with that for a fortnight. If the drafts are consistently right, you can let more of it run unattended. If they are not, you have learned something cheaply instead of expensively.",
      "Then do the next one. Businesses that get value from this do it as a habit, not a project with an end date.",
    ],
  },

  {
    slug: "write-down-what-actually-happens",
    title: "Before you automate anything, write down what actually happens",
    excerpt:
      "The step most automation projects skip, and the reason they stall. Mapping a process in plain terms, and what it usually turns up.",
    publishedOn: "2026-12-19",
    author: AUTHOR,
    topic: "Automation",
    body: [
      "Ask a business how it handles a new enquiry and you will get a confident, tidy answer. Watch it happen and you will see something else: a form that emails two people, one of whom copies it into a spreadsheet, while the other replies directly and forgets to tell anyone.",
      "Both versions are true. The tidy one is how it is supposed to work, and the messy one is what you would be automating.",
      { heading: "How to map it without it becoming a project" },
      "Take one process. Follow a single real case through it, start to finish, and write down each step as it actually occurs. Not what should happen \u2014 what did.",
      "For each step, note three things: who does it, what they need in front of them, and what they produce. That is enough. Flowcharting software is not required and usually slows this down.",
      "Do it for three or four recent cases rather than one. The differences between them are where the interesting parts are.",
      { heading: "What this usually turns up" },
      {
        list: [
          "A step that exists because of a system you no longer use.",
          "The same information keyed in twice, in two places, by two people.",
          "A handover that depends on one person noticing something, with nothing to catch it when they do not.",
          "A delay that everyone has stopped seeing \u2014 the quote that waits two days because it needs a signature from someone who is rarely at a desk.",
          "A step nobody can explain, which is usually the most interesting one.",
        ],
      },
      "A good proportion of what you find can be deleted or simplified without any software at all. Do that first. Automating a step that should not exist makes it permanent.",
      { heading: "Then decide what is worth building" },
      "With the map in front of you, the candidates are obvious: the copying, the chasing, the waiting for someone to notice. Rank them by how often they happen and how much it costs when they go wrong, and start at the top.",
      "Be honest about the ones that look automatable but are not. If a step requires judgement that nobody can write down, software will not acquire it.",
      { heading: "Keep the map" },
      "It dates quickly, which is a feature. When something changes, the difference between the map and reality is the clearest signal you will get that a process has drifted \u2014 and it saves having this conversation from scratch next year.",
      "This is the whole of what an automation audit is, done properly: not a sales exercise, but a written account of what your business does now, with the obvious waste marked on it.",
    ],
  },

  {
    slug: "which-task-to-automate-first",
    title: "Which task should you automate first?",
    excerpt:
      "A way to rank the candidates that does not depend on guessing at return on investment, and the trap of starting with the most interesting one.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Automation",
    body: [
      "Once you have a list of things that could be automated, the question becomes which one to do. The instinct is to pick the most interesting, or the one the loudest person complains about. Both are usually wrong.",
      { heading: "Score them on three things" },
      "You do not need a spreadsheet of projected savings. You need three rough numbers per candidate, and rough is fine, because what you are after is an order, not a forecast.",
      {
        list: [
          "How often does it happen? Per week, roughly. Something that runs forty times a week will repay a build that something running twice a month never will.",
          "How long does it take each time, including the context switch? A two-minute job that interrupts somebody costs more than two minutes.",
          "What does it cost when it goes wrong? A missed follow-up costs a sale. A mistyped invoice costs an awkward phone call. A missed safety check costs something else entirely.",
        ],
      },
      "Multiply frequency by time for the size of the prize, and use the third number to break ties. The thing at the top is usually dull, which is a good sign.",
      { heading: "Then apply two filters" },
      "First: can you describe the rules completely, in a few sentences, without using the word \u201cusually\u201d more than once? If not, it is not ready. Write the process down properly before building anything.",
      "Second: does it touch a customer? Not a reason to avoid it, but a reason to build it with approval in the middle \u2014 the automation drafts, a person sends \u2014 rather than letting it run unattended from day one.",
      { heading: "The trap" },
      "The most interesting candidate is almost always the one with the most judgement in it, which is to say the one that will take longest and work least well. It is also the one that makes the best demo.",
      "Starting there is how an automation programme gets a bad name internally before it has delivered anything. Start with the dull copying job that everybody hates. Deliver it in a week. Then you have both a result and the credibility to attempt something harder.",
      { heading: "A reasonable first six months" },
      "One automation live and trusted inside a month. Three or four by six months, each one small, each one replacing something a person was definitely doing.",
      "That is slower than the pitch decks suggest and faster than most businesses manage, because most businesses try to do the whole thing at once and stop when the first big one stalls.",
    ],
  },

  {
    slug: "what-does-business-automation-cost",
    title: "What does business automation actually cost?",
    excerpt:
      "Why nobody will give you a number up front, what the real cost components are, and how to work out what a piece of automation is worth to you before you ask anyone for a quote.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Automation",
    body: [
      "This is the question everyone wants answered first and nobody answers honestly, because the real answer is that it depends almost entirely on what you are automating \u2014 and the person asking usually has not pinned that down yet.",
      "What can be explained is where the money actually goes, so you can tell a reasonable quote from an unreasonable one.",
      { heading: "The four costs" },
      {
        list: [
          "Working out what happens now. Mapping the process, which is unglamorous and is where projects are saved or lost. Skipping it is the most expensive saving available.",
          "Building the thing. Usually the smallest of the four once the first is done properly.",
          "The software it runs on. Monthly, per seat or per use. This is the cost that keeps arriving after the project ends.",
          "Keeping it working. Systems change, suppliers change their interfaces, your business changes. An automation nobody maintains quietly stops being true.",
        ],
      },
      "A quote that covers only the second of those is not a cheaper quote. It is an incomplete one.",
      { heading: "Work out what it is worth to you first" },
      "Before anyone quotes, do this yourself. Take the job, multiply how often it happens by how long it takes, and convert that to a cost at a realistic hourly rate for whoever does it.",
      "Then add what it costs when it goes wrong, as honestly as you can. If a missed follow-up loses one job a month, that number is probably larger than the labour.",
      "Now you have an annual figure. A piece of automation that costs a meaningful fraction of that in year one, and much less after, is worth doing. One that does not is not, however clever it is.",
      { heading: "Why the range is so wide" },
      "Connecting two systems that both have decent interfaces and agree on what a customer is: straightforward. Connecting two systems where one has no interface, and the customer records do not match, and three people maintain their own version of the list: a different piece of work entirely, and most of it is not automation at all.",
      "That is why the first conversation is always about your process rather than your budget. Anyone who quotes a number before seeing how you actually work is guessing, and you will pay for the guess either way.",
      { heading: "What to ask for" },
      "Ask for the smallest useful first piece, priced on its own, with the ongoing software costs named separately. If that works, do the next one.",
      "A programme broken into pieces that each pay for themselves is a programme you can stop at any point without having wasted the money. One big build is a bet.",
    ],
  },

  {
    slug: "why-automation-projects-stall",
    title: "Why automation projects stall",
    excerpt:
      "They rarely fail loudly. They go quiet \u2014 and the reasons are consistent enough to plan around.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Automation",
    body: [
      "Automation projects do not usually collapse. They go quiet. The build is mostly finished, the person who asked for it has moved on to something else, and six months later somebody notices it is not actually being used.",
      "The reasons repeat.",
      { heading: "The data was not ready" },
      "The most common one by far. The automation needed to know which customer a job belonged to, and it turned out there were three lists of customers that disagreed with each other.",
      "This is discoverable in an afternoon, before anything is built, by looking at the actual records rather than the system that holds them. Nobody does, because it is boring and because the demo looked fine on tidy data.",
      { heading: "Nobody owned it" },
      "An automation is a small piece of software running in your business. Software needs somebody whose job includes noticing when it stops.",
      "Without that, the first time it fails quietly \u2014 and it will, because something upstream changed \u2014 nobody finds out until a customer does.",
      { heading: "It automated the wrong step" },
      "The step that was annoying was not the step that was slow. Automating the five-minute irritation while the two-day wait for an approval stays untouched produces something that is genuinely faster and feels exactly the same.",
      "Mapping the process end to end is what prevents this, and it is the step most often skipped.",
      { heading: "It was all or nothing" },
      "A build that only delivers value when the whole thing is finished is a build that delivers nothing for months and then has to be right first time.",
      "Broken into pieces that each stand alone, the same work produces something useful in week two, and a stall at week ten still leaves you ahead.",
      { heading: "People did not trust it" },
      "If staff cannot see what the automation did, they check it manually. Now the job takes longer than before and the automation is a cost with no saving.",
      "A visible log of what it did, and an easy way to undo it, is not a nice-to-have. It is the difference between a tool people rely on and one they work around.",
      { heading: "The common thread" },
      "Every one of these is a problem of preparation or of trust, not of technology. The build is rarely the hard part, which is why choosing on technical cleverness tends to disappoint.",
    ],
  },

  {
    slug: "automating-customer-follow-up",
    title: "Automating follow-up without annoying anybody",
    excerpt:
      "Most lost business is not lost to a competitor; it is lost to silence. How to chase properly, and where automated follow-up tips into being a nuisance.",
    publishedOn: "2026-12-20",
    author: AUTHOR,
    topic: "Automation",
    body: [
      "Somebody asked for a quote. You sent it. They did not reply. Three weeks later they bought from someone who asked them twice.",
      "This is the most common hole in a small business, and it is not a sales skills problem. It is that following up is nobody's actual job, so it happens when there is time, and there is never time.",
      { heading: "What good follow-up looks like" },
      "Two or three touches, spaced out, each one adding something rather than repeating the last.",
      {
        list: [
          "A few days after the quote: check it arrived and ask whether anything in it needs explaining.",
          "A week or so later: something genuinely useful \u2014 a relevant example, an answer to the question people usually ask next.",
          "A final one: a plain, unembarrassed close. \u201cShall I keep this open, or is it not the right time?\u201d",
        ],
      },
      "Then stop. A fourth and fifth message does not win the job, and it is the point at which you become the supplier who will not take a hint.",
      { heading: "The bit worth automating" },
      "Not the writing \u2014 the remembering. The automation's job is to notice that a quote has been out for four days with no reply, and to put a drafted message in front of somebody.",
      "Keeping a person in the loop at that point matters more than it sounds. They know that this particular customer has just gone on holiday, or that the job was already lost on the phone yesterday. The automation does not.",
      { heading: "Where it tips into a nuisance" },
      {
        list: [
          "When it keeps going after a reply. Nothing says \u201cnobody read your email\u201d like the next automated chase arriving the day after you answered.",
          "When it pretends to be personal and obviously is not. \u201cI was just thinking about your project\u201d at 03:00 on a Sunday fools nobody.",
          "When every channel fires at once. An email and a text and a WhatsApp about the same quote is three times the irritation and no more likely to work.",
          "When there is no easy way to say no. Make stopping easy and the people who stay are worth more.",
        ],
      },
      { heading: "A fair test" },
      "Read the sequence as if you were the customer and had simply been busy. If any message would make you think less of the business, cut it.",
      "Follow-up done well reads like somebody competent keeping track. Done badly it reads like a machine with your email address, and people can tell the difference immediately.",
    ],
  },
];
