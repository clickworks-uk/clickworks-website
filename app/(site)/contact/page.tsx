import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageIntro } from "@/components/PageIntro";
import { COMPANY, SOCIALS, TRADING_NAME, WHATSAPP_HREF } from "@/lib/company";

export const metadata: Metadata = {
  title: "Contact - Clickworks",
  description: "Talk to Clickworks about automating your business. Email us, message us on WhatsApp or send an enquiry.",
};

/* The enquiry form under this page comes from the site layout. */
export default function ContactPage() {
  const profiles = SOCIALS.filter((s) => s.href);

  return (
    <>
      <PageIntro
        title="Get in touch"
        lede={`Tell us what is eating your team\u2019s time and we will tell you whether ${TRADING_NAME} is the right fit.`}
      />

      <Container className="max-w-3xl pb-20 sm:pb-28">
        {COMPANY.contactEmail ? (
          <p className="text-lg text-ink">
            Email us at{" "}
            <a
              href={`mailto:${COMPANY.contactEmail}`}
              className="font-semibold underline underline-offset-4 hover:text-ink-muted"
            >
              {COMPANY.contactEmail}
            </a>
            .
          </p>
        ) : (
          <p className="text-lg text-ink">
            Our contact address is being set up and will be published here
            shortly.
          </p>
        )}

        {COMPANY.whatsapp && (
          <p className="mt-4 text-lg text-ink">
            Or message us on WhatsApp:{" "}
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4 hover:text-ink-muted"
            >
              {COMPANY.whatsapp}
            </a>
          </p>
        )}

        {COMPANY.registeredAddress && (
          <div className="mt-10">
            <h2 className="text-sm font-medium text-ink-muted">
              Registered office
            </h2>
            <address className="mt-2 not-italic text-base text-ink">
              {COMPANY.registeredAddress}
            </address>
          </div>
        )}

        {profiles.length > 0 && (
          <div className="mt-10">
            <h2 className="text-sm font-medium text-ink-muted">Elsewhere</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {profiles.map((profile) => (
                <li key={profile.label}>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base text-ink underline underline-offset-4 hover:text-ink-muted"
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </>
  );
}
