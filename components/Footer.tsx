import { Instagram, Linkedin, Youtube } from "lucide-react";
import { Container } from "@/components/Container";
import { Wordmark } from "@/components/Wordmark";
import { NewsletterForm } from "@/components/NewsletterForm";
import { TikTokIcon, XIcon } from "@/components/BrandIcons";
import {
  COMPANY,
  HAS_LEGAL_DETAILS,
  SOCIALS,
  SOCIAL_HANDLE,
  TRADING_NAME,
} from "@/lib/company";
import { SERVICE_SLIDES } from "@/lib/content";

const COLUMNS = [
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      // Named as the nav names it, rather than "Core Team".
      { label: "Community", href: "/community" },
      { label: "Contact", href: "/contact" },
    ],
    // Second group stacked under the first, as in the reference layout.
    subHeading: "Terms & Policies",
    subLinks: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
  {
    heading: "Services",
    // Taken from the one list the rails and the services page use, so the
    // footer cannot fall behind it again. Each goes where its tile goes.
    links: SERVICE_SLIDES.map((service) => ({
      label: service.label,
      href: `/enquiry?service=${service.slug}`,
    })),
  },
  {
    heading: "Explore",
    links: [
      { label: "Projects", href: "/projects" },
      { label: "Start an enquiry", href: "/enquiry" },
    ],
  },
];

const SOCIAL_ICONS = {
  Instagram,
  TikTok: TikTokIcon,
  X: XIcon,
  LinkedIn: Linkedin,
  YouTube: Youtube,
} as const;

export function Footer() {
  // Only render profiles that actually have a destination.
  const profiles = SOCIALS.filter((s) => s.href);

  return (
    <footer className="border-t border-line bg-paper py-14 sm:py-20">
      <Container>
        <a href="/" className="inline-block text-3xl">
          <Wordmark alt="Clickworks home" sizes="200px" />
        </a>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {COLUMNS.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="text-sm font-medium text-ink-muted">
                {column.heading}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-ink transition-colors hover:text-ink-muted"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>

              {column.subHeading && (
                <>
                  <h3 className="mt-8 text-sm font-medium text-ink-muted">
                    {column.subHeading}
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {column.subLinks?.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-sm text-ink transition-colors hover:text-ink-muted"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </nav>
          ))}

          <NewsletterForm />
        </div>

        {/*
          Statutory business identification, required of a limited company's
          website by the Companies (Trading Disclosures) Regulations 2015:
          registered name, company number, place of registration, registered
          office.

          Each line appears only once a real value is set in lib/company.ts,
          so nothing invented is published, and the parts are independent —
          the company number shows whether or not the registered name has
          been filled in, rather than being hidden behind it.
        */}
        {HAS_LEGAL_DETAILS && (
          <div className="mt-14 border-t border-line pt-8 text-sm leading-relaxed text-ink-muted">
            <h2 className="sr-only">Company details</h2>
            <p>
              {COMPANY.legalName && <>{COMPANY.legalName} &middot; </>}
              Registered in England and Wales, company no.{" "}
              {COMPANY.companiesHouseUrl ? (
                <a
                  href={COMPANY.companiesHouseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-ink"
                >
                  {COMPANY.registrationNumber}
                </a>
              ) : (
                COMPANY.registrationNumber
              )}
              {COMPANY.vatNumber && <> &middot; VAT {COMPANY.vatNumber}</>}
            </p>
            {COMPANY.registeredAddress && (
              <address className="not-italic">
                Registered office: {COMPANY.registeredAddress}
              </address>
            )}
            {COMPANY.contactEmail && (
              <p>
                <a
                  href={`mailto:${COMPANY.contactEmail}`}
                  className="underline underline-offset-4 transition-colors hover:text-ink"
                >
                  {COMPANY.contactEmail}
                </a>
              </p>
            )}
          </div>
        )}

        <div className="mt-16 flex flex-col items-center gap-6 text-center sm:mt-20 sm:flex-row sm:justify-between sm:text-left">
          <p className="order-2 text-sm text-ink-muted sm:order-1 sm:flex-1" />

          <p className="order-1 text-sm text-ink-muted sm:order-2">
            {/*
              The trading name here, not the registered one. The register's
              all-caps form belongs in the statutory line above; shouting it
              again in the copyright reads as a mistake.
            */}
            © {new Date().getFullYear()} {TRADING_NAME}. All rights reserved.
          </p>

          <div className="order-3 flex items-center gap-4 sm:flex-1 sm:justify-end">
            <span className="text-sm text-ink-muted">{SOCIAL_HANDLE}</span>
            {profiles.map(({ label, href }) => {
              const Icon = SOCIAL_ICONS[label as keyof typeof SOCIAL_ICONS];
              return (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${TRADING_NAME} on ${label} (opens in a new tab)`}
                  className="text-ink-muted transition-colors hover:text-ink"
                >
                  <Icon className="size-[18px]" />
                </a>
              );
            })}
          </div>
        </div>
      </Container>
    </footer>
  );
}
