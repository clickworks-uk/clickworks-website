import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { PRIVACY_CONTACT, TRACKING_ENABLED } from "@/lib/company";

export const metadata: Metadata = {
  title: "Cookie Policy - Clickworks",
  description: "Which cookies this site sets, and how to control them.",
};

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="This page lists the cookies this site places, and how you control them."
    >
      <LegalSection heading="What we set today">
        {TRACKING_ENABLED ? (
          <p>
            We set optional cookies for the purposes listed below, and nothing
            beyond what is strictly necessary is placed until you accept.
          </p>
        ) : (
          <p>
            <strong className="font-semibold text-ink">
              Reading this site sets no cookies.
            </strong>{" "}
            There are no optional cookies today: no analytics, no advertising
            pixel and no embedded media that stores anything on your device.
          </p>
        )}
      </LegalSection>

      <LegalSection heading="Essential cookies">
        <p>
          These are only set when you sign in to the client portal, and it does
          not work without them.
        </p>
        <p>
          authjs.session-token keeps you signed in, for up to 8 hours.
          authjs.csrf-token protects the sign-in form, and
          authjs.callback-url remembers where to send you afterwards; both go
          when you close your browser. Their names may carry a __Secure- or
          __Host- prefix.
        </p>
        <p>
          Our own team also gets sc_pending or meta_pending for 10 minutes
          while linking a Google Search Console or Meta account.
        </p>
      </LegalSection>

      <LegalSection heading="Other things kept on your device">
        <p>
          Your answer to the cookie banner and your display preferences, such
          as text size, are kept in your browser&rsquo;s local storage. They
          are not cookies and are not sent to us.
        </p>
      </LegalSection>

      <LegalSection heading="Your choice">
        <CookieSettingsButton />
      </LegalSection>

      <LegalSection heading="If that changes">
        <p>
          Before any non-essential cookie is introduced, nothing will be set
          unless you have accepted. Strictly necessary cookies — the kind
          required for the site to function — may be set without consent, and
          this page will name each one, say what it does and how long it
          lasts.
        </p>
      </LegalSection>

      <LegalSection heading="Controlling cookies in your browser">
        <p>
          Every major browser lets you block or delete cookies for a site from
          its privacy or site-settings panel. Blocking cookies will not stop you
          reading these pages.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        {PRIVACY_CONTACT ? (
          <p>
            Questions about this policy:{" "}
            <a
              href={`mailto:${PRIVACY_CONTACT}`}
              className="text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              {PRIVACY_CONTACT}
            </a>
            .
          </p>
        ) : (
          <p>
            A contact address will be published here. Until then, please use the
            details on our Contact page.
          </p>
        )}
      </LegalSection>
    </LegalPage>
  );
}
