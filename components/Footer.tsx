import { Instagram, Linkedin, Youtube } from "lucide-react";
import { Container } from "@/components/Container";
import { TikTokIcon, XIcon } from "@/components/BrandIcons";
import { COMPANY, SOCIALS, SOCIAL_HANDLE, TRADING_NAME, WHATSAPP_HREF } from "@/lib/company";
import { SERVICE_SLIDES } from "@/lib/content";

type Link = { label: string; href: string };

/*
  Columns of plain links with a small bold heading each, after the
  reference footer. A column may also carry a sub-heading with its own
  links under it — only the portals use that, because "Client portal" and
  "Team portal" mean nothing on their own next to "About Us".
*/
const COLUMNS: {
  heading: string;
  links: Link[];
  groups?: { heading: string; links: Link[] }[];
}[] = [
    {
      heading: "Services",
      // From the one list the rails and the services page use, so the
      // footer cannot fall behind it.
      links: SERVICE_SLIDES.map((service) => ({
        label: service.label,
        href: `/enquiry?service=${service.slug}`,
      })),
    },
    {
      heading: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Projects", href: "/projects" },
        { label: "Resources", href: "/resources" },
        /*
          The register entry itself, not just the number in the small print
          below. Anyone deciding whether to hand us their business can check
          the company exists without hunting for it.
        */
        { label: "Companies House", href: COMPANY.companiesHouseUrl },
      ],
      groups: [
        {
          // The portals are reachable from here and nowhere else: they are
          // for people who already have an account, not passing visitors.
          heading: "Database",
          links: [
            { label: "Client portal", href: "/portal/client" },
            { label: "Team portal", href: "/portal/employee" },
          ],
        },
      ],
    },
    {
      heading: "Get in touch",
      links: [
        { label: "Start an enquiry", href: "/enquiry" },
        { label: "Contact", href: "/contact" },
        { label: "WhatsApp", href: WHATSAPP_HREF },
      ],
    },
  ];

/** The small print row, as inline links rather than a column. */
const LEGAL = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Use of Cookies", href: "/cookies" },
  { label: "Terms of Use", href: "/terms" },
];

const SOCIAL_ICONS = {
  Instagram,
  TikTok: TikTokIcon,
  X: XIcon,
  LinkedIn: Linkedin,
  YouTube: Youtube,
} as const;

export function Footer() {
  const profiles = SOCIALS.filter((s) => s.href);

  return (
    <footer className="border-t border-line bg-paper-soft py-12 text-xs sm:py-14">
      <Container>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {COLUMNS.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="font-retro text-[13px] text-ink">{column.heading}</h2>
              <ul className="mt-3 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-ink-muted transition-colors hover:text-ink hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>

              {column.groups?.map((group) => (
                <div key={group.heading} className="mt-5">
                  <h3 className="font-retro text-[13px] text-ink">{group.heading}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-ink-muted transition-colors hover:text-ink hover:underline"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ))}

          <div>
            <h2 className="font-retro text-[13px] text-ink">Follow</h2>
            <p className="mt-3 text-ink-muted">{SOCIAL_HANDLE}</p>
            <div className="mt-3 flex items-center gap-4">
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
        </div>

        {/*
          The "more ways to reach us" line, then the rule and the small
          print, as in the reference.
        */}
        {COMPANY.contactEmail && (
          <p className="mt-12 text-ink-muted">
            More ways to work with us:{" "}
            <a
              href="/enquiry"
              className="text-ink underline underline-offset-4 hover:no-underline"
            >
              start an enquiry
            </a>
            , or email{" "}
            <a
              href={`mailto:${COMPANY.contactEmail}`}
              className="text-ink underline underline-offset-4 hover:no-underline"
            >
              {COMPANY.contactEmail}
            </a>
            .
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p>
              Copyright &copy; {new Date().getFullYear()} {TRADING_NAME}. All
              rights reserved.
            </p>
            {/*
              The statutory company details are no longer printed here —
              they live on the Terms page, which this row links to. The
              Companies (Trading Disclosures) Regulations require them on
              the website, not on every page of it.
            */}
            {LEGAL.map((item) => (
              <span key={item.label} className="flex items-center gap-3">
                <span aria-hidden="true" className="text-line">
                  |
                </span>
                <a
                  href={item.href}
                  className="transition-colors hover:text-ink hover:underline"
                >
                  {item.label}
                </a>
              </span>
            ))}
          </div>

          <p className="shrink-0">United Kingdom</p>
        </div>
      </Container>
    </footer>
  );
}
