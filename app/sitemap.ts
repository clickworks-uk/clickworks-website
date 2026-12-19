import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/company";
import { PROJECTS } from "@/lib/content";
import { ARTICLES } from "@/lib/resources";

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
  { path: "/resources", priority: 0.6, changeFrequency: "weekly" },
  { path: "/enquiry", priority: 0.6, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const fixed = ROUTES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));

  /*
    The two listings that grow. Written out from the same data the pages
    render from, so a project or an article cannot be published and then
    quietly left out of search results because somebody forgot this file.
  */
  const projects = PROJECTS.map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    lastModified,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  const articles = ARTICLES.map((article) => ({
    url: `${SITE_URL}/resources/${article.slug}`,
    // The article's own date, not today's: an unchanged article that
    // claims to have been modified this morning is noise to a crawler.
    lastModified: new Date(`${article.publishedOn}T00:00:00Z`),
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  return [...fixed, ...projects, ...articles];
}
