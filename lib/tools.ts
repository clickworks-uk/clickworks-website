/**
 * The tools Clickworks builds with.
 *
 * Every entry here is something actually in use in our own work — the
 * website you are reading, the client portal behind it, and ClickWorks OS.
 * That rule matters: a logo wall of things we have heard of is the easiest
 * claim on a site to check and the most embarrassing to get caught on.
 *
 * Names are set in type rather than shown as logos. Someone else's
 * trademark on our page needs their permission, and a row of wordmarks we
 * have redrawn ourselves looks worse than clean type anyway.
 *
 * To add one: it goes in only once we have shipped something with it.
 */
export type Tool = {
  name: string;
  /** What we actually use it for, in one line. */
  use: string;
  /** Grouping shown as the eyebrow on the card. */
  kind:
    | "Build"
    | "Data"
    | "AI"
    | "Messaging"
    | "Payments"
    | "Measurement";
};

export const TOOLS: Tool[] = [
  {
    name: "Next.js",
    kind: "Build",
    use: "The framework behind this site, the client portal and ClickWorks OS.",
  },
  {
    name: "React",
    kind: "Build",
    use: "Everything on screen, from the enquiry form to the dashboards.",
  },
  {
    name: "TypeScript",
    kind: "Build",
    use: "Types across the whole codebase, so a wrong shape fails before it ships.",
  },
  {
    name: "Tailwind CSS",
    kind: "Build",
    use: "The design system — one set of tokens driving every page.",
  },
  {
    name: "Vercel",
    kind: "Build",
    use: "Hosting and deployment. Every push is built, previewed and released.",
  },
  {
    name: "Neon",
    kind: "Data",
    use: "Serverless Postgres, in London, holding client and portal data.",
  },
  {
    name: "Drizzle",
    kind: "Data",
    use: "Typed database access and versioned migrations.",
  },
  {
    name: "Auth.js",
    kind: "Data",
    use: "Sign-in for both portals, with two-factor on every account.",
  },
  {
    name: "Claude",
    kind: "AI",
    use: "The assistant on this site, and the one drafting work inside ClickWorks OS.",
  },
  {
    name: "ElevenLabs",
    kind: "AI",
    use: "Voice, so an assistant can be spoken to rather than typed at.",
  },
  {
    name: "Resend",
    kind: "Messaging",
    use: "Enquiries and newsletter sign-ups, delivered to a real inbox.",
  },
  {
    name: "WhatsApp Cloud API",
    kind: "Messaging",
    use: "Where a client's customers actually reply — wired into ClickWorks OS.",
  },
  {
    name: "Twilio",
    kind: "Messaging",
    use: "SMS for reminders and confirmations when WhatsApp is not the fit.",
  },
  {
    name: "Stripe",
    kind: "Payments",
    use: "Invoices a client can pay from their portal.",
  },
  {
    name: "Google Search Console",
    kind: "Measurement",
    use: "Real search figures in the portal, read straight from the source.",
  },
  {
    name: "Meta",
    kind: "Measurement",
    use: "Facebook and Instagram numbers alongside the search ones.",
  },
];
