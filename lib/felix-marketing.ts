/*
  Marketing basics the articles do not cover, so Felix can still answer them.

  General, plain explanations only: no figures, no promised results, and
  nothing about what Clickworks has achieved for anyone.
*/

export type Note = { about: RegExp; answer: string };

/** Most specific first. */
export const MARKETING_NOTES: Note[] = [
  {
    about: /seo (is )?(dead|over|pointless)|(is|does) seo (still )?(worth|matter|work)/,
    answer:
      "SEO is not dead. AI assistants read the same web that search engines do, so the work that makes a page easy to find also helps it get quoted.",
  },
  {
    about: /data\b.*\b(ai|chatgpt)\b|\b(ai|chatgpt)\b.*\b(data|safe|private)\b/,
    answer:
      "It depends on the tool and the plan. Check whether what you type is used for training, where it is stored, who can see it and whether you can delete it. Keep customer details out of any tool that cannot answer those.",
  },
  {
    about: /bounce rate|page ?views|time on (the )?page|vanity metric/,
    answer:
      "Those rarely change a decision. A bounce can mean someone found what they wanted at once, and views do not tell you who enquired. Track enquiries by where they came from, and how many become work.",
  },
  {
    about: /(heard|hear|hearing|find out|found out) about (us|me)|where .*(customers|enquiries) (come|came) from|attribution/,
    answer:
      "Ask them. Add a how did you hear about us box to your enquiry form and let people answer in their own words. It is messier than analytics, and often closer to the truth.",
  },
  {
    about: /(losing|lose|lost|missing out on) (my |our )?(leads|enquiries|customers|sales|work)/,
    answer:
      "Look at the gaps after someone enquires. Reply quickly, send a quote that says what is included and what happens next, and follow up more than once. Check your last twenty enquiries to see where they stopped.",
  },
  {
    about: /what(s| is| does) (a )?crm\b/,
    answer:
      "A CRM is one place that holds your customers, enquiries and follow ups, so nothing depends on memory. It only works if people keep it up to date, so choose the simplest one your team will really use.",
  },
  {
    about: /local seo|google business|business profile|google maps|near me/,
    answer:
      "Local SEO is about showing up when someone nearby searches for what you do. Claim your Google Business Profile, keep your name, address, hours and services accurate, add real photos, and ask happy customers for reviews.",
  },
  {
    about: /seo (vs|versus|or) (ppc|ads|paid)|(ppc|ads|paid)\w* (vs|versus|or) seo|organic (vs|versus|or) paid|paid (vs|versus|or) organic/,
    answer:
      "Paid ads bring visitors as soon as they run and stop when you stop paying. SEO takes longer to build but keeps working afterwards. Many businesses use ads to learn which searches turn into enquiries, then write pages for those.",
  },
  {
    about: /\bppc\b|pay per click|google ads|paid (ads|advertising|search|social|marketing)|(run|running|try|use|start)( some)? ads\b|(facebook|meta|instagram|tiktok|linkedin) ads|advertising/,
    answer:
      "Paid advertising puts you in front of people straight away, and you pay for clicks or views. Start with a small budget, one clear offer and one landing page, and count enquiries rather than clicks. If you cannot tell which ads brought enquiries, fix that before spending more.",
  },
  {
    about: /cost per click|\bcpc\b/,
    answer:
      "Cost per click is what you pay each time someone clicks your ad. A cheap click that never enquires costs more in the end than a dearer one that does, so judge it by cost per enquiry.",
  },
  {
    about: /click ?through|\bctr\b/,
    answer:
      "Click through rate is the share of people who saw something and clicked it. It tells you whether a headline or advert is interesting, not whether it earns money, so check it alongside enquiries.",
  },
  {
    about: /conversion|convert/,
    answer:
      "Your conversion rate is the share of visitors or enquiries that do what you wanted, such as getting in touch or buying. To improve it, make one next step obvious, ask for less on forms, answer faster, and say clearly what you do and where.",
  },
  {
    about: /call to action|\bcta\b/,
    answer:
      "A call to action is the thing you ask someone to do next, such as book a call or send an enquiry. Give each page one main action, say it in plain words, and make it easy to reach on a phone.",
  },
  {
    about: /landing page/,
    answer:
      "A landing page is a page built for one visitor and one action, usually where an advert or email sends people. Repeat the promise that brought them there, explain the offer, and ask for one thing.",
  },
  {
    about: /a ?\/? ?b test|split test/,
    answer:
      "A B testing means showing two versions of something to different people and keeping the one that does better. Change one thing at a time, and do not call a winner from a handful of visits.",
  },
  {
    about: /retarget|remarket/,
    answer:
      "Retargeting shows adverts to people who have already visited you. It can remind the interested ones, but it needs proper cookie consent, and it wears people out if the same advert follows them everywhere.",
  },
  {
    about: /sales funnel|marketing funnel|\bfunnel\b|customer journey/,
    answer:
      "A sales funnel is the path from first hearing of you to becoming a customer. People notice you, consider you, enquire, then buy. Find the step where most of them drop off and fix that one first.",
  },
  {
    about: /lead magnet|free (guide|download)/,
    answer:
      "A lead magnet is something useful you give away in return for contact details, such as a checklist or a short guide. It only works if it solves a real problem, and you need permission before sending marketing to those people.",
  },
  {
    about: /(email|e-mail) (marketing|campaign|list|newsletter)|newsletter|mailing list/,
    answer:
      "Email marketing works best to people who asked to hear from you. Send something useful, keep to a pace you can maintain, make one clear request, and make unsubscribing easy. Buying lists damages your reputation and can break UK marketing rules.",
  },
  {
    about: /content (marketing|strategy|plan)|blog(s|ging)?\b|what (should|do|can) (i|we) (write|post)/,
    answer:
      "Content marketing means publishing things your customers actually find useful. Start with the questions they ask you most, answer each one properly on its own page, and keep a steady pace you can stick to.",
  },
  {
    about: /how often .*post|post(ing)? .*how often|which (social|platform)|social media|(grow|more) followers|instagram|tiktok|linkedin|facebook/,
    answer:
      "For social media, pick the one or two places your customers really use. Show real work, answer real questions, and post at a pace you can keep up. Followers matter far less than whether people get in touch.",
  },
  {
    about: /keyword/,
    answer:
      "Keywords are the words people type when they are looking for something. Use the phrases your customers use, start with specific ones, and write one good page per question instead of repeating a phrase.",
  },
  {
    about: /back ?link|link building/,
    answer:
      "A backlink is a link to your site from another one, and search engines treat good ones as a sign of trust. Earn them from suppliers, local groups, trade bodies and genuinely useful content. Avoid buying them.",
  },
  {
    about: /target (audience|market|customer)|ideal (customer|client)|who (should|do) (i|we) (market|sell) to/,
    answer:
      "Your target audience is the group you can help best and want more of. Look at your best past customers, what they had in common, what made them look for help, and the words they used.",
  },
  {
    about: /(online |customer )?reviews?\b|testimonial/,
    answer:
      "Ask for reviews soon after a job has gone well, and make it a single tap. Reply to all of them, including the poor ones, calmly. Never write or buy fake reviews, which is against UK consumer law.",
  },
  {
    about: /brand (voice|tone)|\bbranding\b|what is (a )?brand/,
    answer:
      "Your brand is what people expect from you. Branding is how you shape that, through your name, look, tone and the way you treat people. Consistency matters more than cleverness.",
  },
  {
    about: /\broi\b|return on (investment|ad spend)|\broas\b/,
    answer:
      "Return on investment is what you gained compared with what you spent. For marketing, track where each enquiry came from, how many became work, and what that work was worth.",
  },
  {
    about: /marketing (plan|strategy)|marketing (tips|advice)|(improve|start|do) (my |our )?marketing|how (do|can) (i|we) market/,
    answer:
      "Start simply. Decide who you want more of, say clearly what you do for them, pick one or two places to reach them, and reply to enquiries quickly. Then measure enquiries by source and do more of what works.",
  },
  {
    about: /rank(ing)? (higher|better)|higher (on|in) (google|search)|what is seo\b|\bseo\b.*(mean|stand for)|search engine optimi|(improve|better|help) .*\bseo\b/,
    answer:
      "SEO, or search engine optimisation, is making your site easy for search engines to find, understand and trust. Get the technical basics right, write pages that answer real questions, keep your business details consistent, and give it time.",
  },
];
