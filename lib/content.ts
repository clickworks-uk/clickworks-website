/**
 * Copy and listings shared across the inner pages. Everything here is content
 * rather than layout, so the pages stay about structure and this is the one
 * file to edit when the real material lands.
 */

export type Project = {
  client: string;
  /**
   * URL-safe id, used for the project's own page at /projects/<slug>.
   * Derived from the client name, and fixed here rather than generated so
   * that renaming a client does not silently break a published link.
   */
  slug: string;
  /**
   * The client's logo, for the card front. White artwork, because the cards
   * are dark. Without one the card shows the client's name set in type.
   */
  logo?: string;
  /** The client's own live site, if there is one. Opens in a new tab. */
  href?: string;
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
  /**
   * The case study, paragraph per entry, shown on the project's own page.
   * Empty until the real write-up lands: the page says the study is being
   * written rather than filling the space with something nobody said.
   */
  story?: string[];
  /** What was actually delivered. Shown as a list beside the story. */
  delivered?: string[];
};

/*
  Real clients. Each needs a discipline and a one-line summary before the
  cards read as finished — the card renders the name alone until they are
  filled in, which is deliberate: an invented summary on a real client's
  name is worse than a sparse card.
*/
export const PROJECTS: Project[] = [
  {
    client: "Purus Clean",
    slug: "purus-clean",
    logo: "/projects/purus-clean.png",
    photo: "/projects/purus-clean-cover.webp",
    href: "https://getpurusclean.com/",
  },
];

/** A project by its slug, for the per-project page. */
export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}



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
   */
  description: string;
  /** Its dotted icon, shown on the service tiles. */
  image: string;
};

/**
 * The services rail. Add a line per service — order here is the order shown.
 */
export const SERVICE_SLIDES: ServiceSlide[] = [
  {
    label: "AI Automation",
    slug: "ai-automation",
    image: "/services/ai-automation.png",
    description:
      "The repetitive work handed to software, so your team stops doing it.",
  },
  {
    label: "AI Integration",
    slug: "ai-integration",
    image: "/services/ai-integration.png",
    description:
      "AI built into the tools you already run, not bolted on beside them.",
  },
  {
    label: "AI Receptionist",
    slug: "ai-receptionist",
    image: "/services/ai-receptionist.png",
    description:
      "Answers enquiries, takes messages and books people in, day or night.",
  },
  {
    label: "Booking Systems",
    slug: "booking-systems",
    image: "/services/booking-systems.png",
    description:
      "Online booking with confirmations and reminders, tied to your diary.",
  },
  {
    label: "Lead Generation",
    slug: "lead-generation",
    image: "/services/lead-generation.png",
    description:
      "Finding likely customers and turning their interest into real enquiries.",
  },
  {
    label: "Invoice Handler",
    slug: "invoice-handler",
    image: "/services/invoice-handler.png",
    description:
      "Invoices raised, sent and chased without anyone having to remember.",
  },
  {
    label: "CRM & Systems",
    slug: "crm-systems",
    image: "/services/crm-systems.png",
    description:
      "One place your customer data lives, and systems that talk to each other.",
  },
  {
    label: "Web Development",
    slug: "web-development",
    image: "/services/web-development.png",
    description:
      "Fast, accessible sites built to work hard, not just to look good.",
  },
  {
    label: "Branding",
    slug: "branding",
    image: "/services/branding.png",
    description:
      "Identity, tone of voice, and the system that keeps both consistent.",
  },
  {
    label: "Social Media",
    slug: "social-media",
    image: "/services/social-media.png",
    description:
      "Content and community management that keeps you in the feed.",
  },
  {
    // Search engines and the AI assistants people now ask instead, which is
    // one job rather than two.
    label: "SEO & GEO",
    slug: "seo-geo",
    image: "/services/seo-geo.png",
    description:
      "Found by search engines, and named by the AI assistants people ask.",
  },
  {
    label: "Automation Audit",
    slug: "automation-audit",
    image: "/services/automation-audit.png",
    description:
      "A clear read on what to automate first, and what to leave alone.",
  },
];
