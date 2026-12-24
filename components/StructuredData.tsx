import {
  COMPANY,
  SITE_URL,
  SOCIALS,
  TRADING_NAME,
} from "@/lib/company";
import { SERVICE_SLIDES } from "@/lib/content";

/*
  Organization data, so a search engine can tie this domain to the brand name
  and to the profiles carrying the same name.

  "sameAs" is the part doing the work. "Clickworks" as a string also matches
  Clickworker, Clickworks SEO in Dublin and others; the social profiles are
  what turn the word into this particular business. Those profiles have to
  actually exist for it to help — a sameAs pointing at a 404 is worse than
  none.

  The registered office is published as a PostalAddress, matching the
  footer and Companies House exactly. No phone number is claimed, because
  there is not one to claim.

  The @type stays Organization rather than LocalBusiness: 86-90 Paul Street
  is a registered office, not premises where customers are served, and
  LocalBusiness asserts a place people can visit during opening hours.
  Upgrade it only if there is ever a real office, and only alongside a
  Google Business Profile that says the same thing.
*/
export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: TRADING_NAME,
    ...(COMPANY.legalName ? { legalName: COMPANY.legalName } : {}),
    alternateName: "getclickworks",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/clickworks-black.png`,
    description:
      "Business automation and AI integration: AI automation, AI integration, CRM and systems, web development, branding, social media, SEO and GEO, and automation audits.",
    ...(COMPANY.contactEmail ? { email: COMPANY.contactEmail } : {}),
    ...(COMPANY.registeredAddress
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: "86-90 Paul Street",
            addressLocality: "London",
            postalCode: "EC2A 4NE",
            addressCountry: "GB",
          },
        }
      : {}),
    ...(COMPANY.registrationNumber
      ? {
          identifier: {
            "@type": "PropertyValue",
            name: "Companies House registration number",
            value: COMPANY.registrationNumber,
          },
        }
      : {}),
    sameAs: SOCIALS.filter((s) => s.href).map((s) => s.href),
    // Built from the same list the site renders, so it cannot drift.
    makesOffer: SERVICE_SLIDES.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.label,
        description: service.description,
      },
    })),
  };

  // The name Google prints above a result. Without this it shows the domain.
  const site = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: TRADING_NAME,
    alternateName: ["getclickworks.com"],
    url: `${SITE_URL}/`,
  };

  return (
    <script
      type="application/ld+json"
      // The content is built here from our own data, not from anything a
      // visitor can influence, so there is nothing to inject.
      dangerouslySetInnerHTML={{ __html: JSON.stringify([site, data]) }}
    />
  );
}
