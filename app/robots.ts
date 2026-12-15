import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/company";

/*
  Every marketing page is public and meant to be found. Two things are
  disallowed: /api, whose routes only accept POST and exist to receive form
  submissions, and /portal, which is the signed-in area — its pages also
  send `noindex` themselves, because a disallow rule stops a crawl, not an
  indexing from some other link.
*/
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/portal"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
