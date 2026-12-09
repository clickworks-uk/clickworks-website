import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/company";

/*
  Listed by hand rather than read off the filesystem, so that adding a page
  is a deliberate decision about whether it belongs in search results.

  /coming-soon is deliberately absent: it is the holding page's twin, kept
  for reference, and indexing it would put a "coming soon" result next to
  the real site for the same brand.

  Priorities are relative to each other, not absolute: the home page above
  the things people search for, the policies at the bottom.
*/
const ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1.0, changeFrequency: "monthly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/projects", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "yearly" },
  { path: "/community", priority: 0.6, changeFrequency: "monthly" },
  { path: "/enquiry", priority: 0.6, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ROUTES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
