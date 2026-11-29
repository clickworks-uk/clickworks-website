/**
 * Copy and listings shared across the inner pages. Everything here is content
 * rather than layout, so the pages stay about structure and this is the one
 * file to edit when the real material lands.
 */

export type Project = {
  client: string;
  /**
   * What the work was — "Website", "Branding", "Social Media". Optional
   * because the client names landed before the detail did; the card leaves
   * the line out rather than guessing at it.
   */
  discipline?: string;
  /** One line on what was built and what it was for. Optional, as above. */
  summary?: string;
  /** Cover photo. Drop the file in /public and reference it here. */
  photo?: string;
};

/*
  Real clients. Each needs a discipline and a one-line summary before the
  cards read as finished — the card renders the name alone until they are
  filled in, which is deliberate: an invented summary on a real client's
  name is worse than a sparse card.
*/
export const PROJECTS: Project[] = [
  { client: "URprint" },
  { client: "Jatt Life" },
  { client: "Affitto Properties" },
  { client: "BBC Asian Network" },
];



export type ServiceSlide = {
  /** Caption under the artwork. */
  label: string;
  /** Used in the enquiry link, e.g. "web-development". */
  slug: string;
  /**
   * One line on what the service actually is. Shown in the Services nav
   * dropdown when the item is hovered, so keep it to a single sentence —
   * roughly ten to fourteen words reads best in that panel.
   *
   * DRAFT COPY: written to get the menu working, not signed off. Edit these
   * to say what Clickworks actually sells.
   */
  description: string;
  /**
   * Artwork for the cell. Drop the file in /public and reference it here,
   * e.g. "/services/websites.png". Until one is set the cell shows a neutral
   * slot at the right size, so the row is already laid out correctly.
   */
  image?: string;
  /**
   * What the artwork shows, for anyone who cannot see it. Leave unset for a
   * purely decorative icon: the label underneath already names the service,
   * so repeating it would just be read out twice.
   */
  alt?: string;
};

/**
 * The services rail. Add a line per service — order here is the order shown.
 */
export const SERVICE_SLIDES: ServiceSlide[] = [
  {
    label: "Web Development",
    slug: "web-development",
    description:
      "Fast, accessible sites built to convert, not just to look good.",
    image: "/services/websites.png",
  },
  {
    label: "Social Media",
    slug: "social-media",
    description:
      "Content and community management that keeps you in the feed.",
    image: "/services/social-media.png",
  },
  {
    label: "Branding",
    slug: "branding",
    description:
      "Identity, tone of voice, and the system that keeps both consistent.",
    image: "/services/branding.png",
  },
  {
    label: "Search Engine Optimisation",
    slug: "seo",
    description:
      "Technical fixes and content that earn the rankings you are missing.",
    image: "/services/seo.png",
  },
  {
    label: "Digital Marketing",
    slug: "digital-marketing",
    description:
      "Paid and organic campaigns measured on what they actually return.",
    image: "/services/digital-marketing.png",
  },
  {
    // "Optimisation" to match Search Engine Optimisation above and the rest
    // of the site's British spelling.
    label: "Generative Engine Optimisation",
    slug: "generative-engine-optimisation",
    description:
      "Getting your brand named and quoted by AI search and chat assistants.",
    image: "/services/geo.png",
  },
  {
    label: "Consultation",
    slug: "consultation",
    description:
      "A clear read on what to fix first, and what to leave alone.",
    image: "/services/consultation.png",
  },
  {
    label: "Graphic Design",
    slug: "graphic-design",
    description:
      "Artwork, assets and print that carry the brand everywhere it appears.",
    image: "/services/tag.png",
  },
  {
    label: "Cyber Security",
    slug: "cyber-security",
    description:
      "Finding the holes in your systems before somebody else does.",
    image: "/services/cyber-security.png",
  },
  {
    label: "Software Development",
    slug: "software-development",
    description:
      "Internal tools, integrations and systems built to fit how you work.",
    image: "/services/software-development.png",
  },
];


export type BlogPost = {
  /** URL segment: /blog/<slug>. Changing it breaks any link already shared. */
  slug: string;
  title: string;
  /** One or two lines, shown on the card in the carousel. */
  excerpt: string;
  /** ISO date, e.g. "2026-11-18". Sorting and display both use it. */
  date: string;
  /** Rough reading time in minutes, shown beside the date. */
  minutes: number;
  /** Cover image. Drop the file in /public and reference it here. */
  image?: string;
  /** The article itself, one string per paragraph. */
  body: string[];
};

/*
  ████ DRAFT COPY — NOT WRITTEN BY CLICKWORKS ████

  These four posts are placeholders. I wrote them so the carousel and the
  article pages could be built and looked at; they are not Clickworks'
  opinions, and nothing in them has been checked against what Clickworks
  actually does for clients.

  Replace them with real posts, or empty this array before launch — the
  carousel and its section disappear on their own when it is empty, so
  deleting everything here is safe and leaves no gap on the page.
*/
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "what-generative-engine-optimisation-actually-means",
    title: "What generative engine optimisation actually means",
    excerpt:
      "Being quoted by an AI assistant is not the same as ranking first, and the work is not the same either.",
    date: "2026-11-18",
    minutes: 4,
    body: [
      "Search used to end with a list of links. Increasingly it ends with an answer, and the question for any business is no longer only whether it ranks, but whether it gets named in that answer.",
      "The mechanics are different from classic SEO. An assistant summarising a topic is looking for claims it can attribute: clear statements, on pages that say who is making them, backed by something checkable. Keyword density does nothing. Being the clearest source on a narrow question does a great deal.",
      "In practice that means writing the page you would want quoted. State the thing plainly in the first paragraph. Put your name and credentials on it. Give the number, the date and where it came from, rather than gesturing at industry trends.",
      "It also means structured data, because it removes ambiguity about what your business is and who it serves — which is exactly the ambiguity that keeps you out of an answer.",
    ],
  },
  {
    slug: "the-brief-is-the-work",
    title: "The brief is the work",
    excerpt:
      "Most projects that go wrong went wrong before anyone opened a design tool.",
    date: "2026-11-04",
    minutes: 3,
    body: [
      "Ask ten agencies for a website and you will get ten different prices, which tells you less about the agencies than about the brief. A vague brief is an invitation to guess, and everyone guesses in their own favour.",
      "The briefs that work are boring. They say who the site is for, what that person is trying to do, and what counts as success in a number someone will actually check in six months.",
      "They also say what is out of scope. A line about what you are not building saves more time than any amount of detail about what you are.",
      "If you cannot write that down, the first piece of work is not design. It is a conversation that ends with a page both sides have signed off.",
    ],
  },
  {
    slug: "stop-reporting-impressions",
    title: "Stop reporting impressions",
    excerpt:
      "A number that only goes up is not a measure. It is a comfort blanket.",
    date: "2026-10-21",
    minutes: 3,
    body: [
      "Impressions, reach and follower counts share a useful property for anyone writing a monthly report: they rise. They rise whether or not the work is any good, which is precisely what makes them useless for deciding what to do next.",
      "A metric earns its place by being able to fall. If a change to the campaign could plausibly push the number down, the number is telling you something.",
      "Cost per qualified enquiry can fall. Conversion rate from a specific landing page can fall. Repeat purchase rate can fall. Reach, in practice, does not.",
      "This is not an argument for ignoring the top of the funnel. It is an argument for being honest that a number which never moves against you is decoration, not measurement.",
    ],
  },
  {
    slug: "your-site-is-slow-because-of-images",
    title: "Your site is slow because of images",
    excerpt:
      "It is nearly always images. Here is how to check, and what to do about it.",
    date: "2026-10-07",
    minutes: 5,
    body: [
      "When a site feels slow, the cause is rarely the framework and almost always the pictures. A single uncompressed hero photograph can outweigh every script on the page put together.",
      "Check it yourself: open the browser's network panel, reload, and sort by size. If the top of that list is a photograph, you have found the problem without needing anyone's opinion.",
      "The fix is unglamorous. Serve modern formats. Size the file to the space it actually occupies rather than the space it might occupy on the largest screen you own. Let images below the fold load lazily.",
      "The reason this matters commercially is that the people most affected are on the worst connections, and they are the first to leave. Speed is not a technical nicety; it is who gets to see the site at all.",
    ],
  },
];
