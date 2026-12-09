import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/company";

/*
  The site has nothing to hide from a crawler: every page is public and
  meant to be found. /api is disallowed because those routes only accept
  POST and exist to receive form submissions — there is nothing there to
  index, and a crawler hitting them is noise in the logs.
*/
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
