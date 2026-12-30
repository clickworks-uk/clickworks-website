import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { FELIX_ENABLED, PRIVACY_CONTACT, TRACKING_ENABLED, TRADING_NAME } from "@/lib/company";

export const metadata: Metadata = {
  title: "Privacy Policy - Clickworks",
  description:
    "What Clickworks collects, why, and the rights you have over it under the UK GDPR and CCPA.",
};

/*
  Written against what this site actually does today: an enquiry form, a
  newsletter signup, a chat assistant, no analytics, and no cookies
  beyond the portal's sign-in ones. If that changes — a pixel, an embedded
  player, a newsletter — the "What we collect" and "Cookies" sections must be
  updated in the same change, and TRACKING_ENABLED flipped in lib/company.ts.

  The enquiry form and the newsletter signup post to app/api/enquiry and
  app/api/newsletter, which email the submission on through Resend and store
  nothing themselves. If that route ever starts writing
  to a database, a CRM or a spreadsheet, say so here in the same commit:
  "we do not keep a separate record" stops being true the moment it does.

  This is a working draft, not legal advice. Have a solicitor review it before
  relying on it.
*/
/* Felix only sends messages to an AI model when a key has been set. */
const AI_CHAT = Boolean(process.env.ANTHROPIC_API_KEY);

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`This policy explains what ${TRADING_NAME} does with personal data, and the rights you have over it.`}
    >
      <LegalSection heading="What we collect">
        <p>
          This website runs no analytics, and reading these pages sets no
          cookies. We do not ask who you are unless you contact us, sign up or
          sign in.
        </p>
        <p>
          If you send an enquiry, we collect what you type into the form: your
          name, your email address, the service you picked, your company name
          if you give one, and your message. We need the name, the email
          address and the message to reply; the rest is optional.
        </p>
        <p>
          If you sign up to the newsletter, we collect the email address you
          give us, and nothing else.
        </p>
        {FELIX_ENABLED && (
          <>
            <p>
              If you use Felix, our chat assistant, what you type is{" "}
              {AI_CHAT
                ? "sent to an AI model to write the reply"
                : "sent to our website only to choose a reply"}
              . Felix is not a person. We do not save the conversation, and we ask
              you not to put sensitive information into it.
            </p>
            <p>
              If you use Felix&rsquo;s call button, your browser asks to use your
              microphone and turns what you say into text. Some browsers send the
              audio to their maker, such as Google or Apple, to do this. We do not
              receive or store the recording; the text is treated like a typed
              message.
            </p>
          </>
        )}
        <p>
          If you message us on WhatsApp, we receive your number, the name on
          your WhatsApp profile and what you send, and use them to reply.
          WhatsApp carries the message under its own privacy policy.
        </p>
        <p>
          Our hosting provider records standard server logs for every request —
          IP address, timestamp, the page requested, and browser user agent.
          These are kept for a short period for security and to diagnose
          faults. We do not use them to build a profile of you.
        </p>
        <p>
          If you email us, we hold your message and address for as long as
          needed to answer and to keep a record of the correspondence.
        </p>
      </LegalSection>

      <LegalSection heading="Why we are allowed to hold it">
        <p>
          Server logs rest on our legitimate interest in keeping the site
          available and secure. Enquiries and email correspondence rest on
          steps taken at your request before entering a contract, or on our
          legitimate interest in replying to you.
        </p>
        <p>
          The newsletter rests on your consent, given by submitting the signup
          form. You can withdraw it at any time, either through the
          unsubscribe link on every issue or by emailing us, and we will stop
          and delete your address.
        </p>

      </LegalSection>

      <LegalSection heading="Cookies">
        <p>
          {TRACKING_ENABLED
            ? "We use cookies as described in our Cookie Policy, and ask for your consent before any that are not strictly necessary are set."
            : "We use essential cookies to sign you in to the client portal. We set no optional cookies, and would only do so if you accepted them. The Cookie Policy lists each one."}
        </p>
      </LegalSection>

      <LegalSection heading="Sharing">
        <p>
          We do not sell personal data, and we do not share it for advertising.
          Data is processed by our hosting provider purely to deliver the site,
          and enquiries are passed through Resend, our email provider, purely to
          deliver them to our inbox.
          {FELIX_ENABLED &&
            ` Chat messages are processed by our hosting provider${AI_CHAT ? " and by Anthropic, who make the AI model," : ""} to produce Felix’s replies.`}
        </p>
      </LegalSection>

      <LegalSection heading="How long we keep it">
        <p>
          An enquiry arrives as an email and is kept in our inbox for as long
          as we need it to answer you and to keep a record of the
          correspondence, and no longer than three years after our last
          contact. We do not keep a separate record of form submissions
          anywhere else. Ask us to delete yours sooner and we will.
        </p>
        <p>
          A newsletter address is kept until you unsubscribe, or until the
          newsletter stops, whichever comes first.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights under the UK GDPR">
        <p>
          You have the right to ask for a copy of the data we hold about you,
          to have it corrected or erased, to object to or restrict how we use
          it, and to receive it in a portable form. You can withdraw consent at
          any time where consent is the basis we rely on.
        </p>
        <p>
          You also have the right to complain to the Information Commissioner&rsquo;s
          Office at ico.org.uk.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights under the CCPA">
        <p>
          If you are a California resident you may request the categories and
          specific pieces of personal information collected about you, request
          deletion, and know whether it has been sold or shared. We do not sell
          or share personal information as those terms are defined by the CCPA,
          so there is nothing to opt out of. You will not be treated
          differently for exercising any of these rights.
        </p>
      </LegalSection>

      <LegalSection heading="International transfers">
        <p>
          The site is served from a global content network, so a request may be
          handled by a server outside the UK or EEA. Transfers are covered by
          the hosting provider&rsquo;s standard contractual clauses.
          {AI_CHAT ? " Chat messages may also be processed outside the UK by the AI provider." : ""}
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        {PRIVACY_CONTACT ? (
          <p>
            For any request under this policy, write to{" "}
            <a
              href={`mailto:${PRIVACY_CONTACT}`}
              className="text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              {PRIVACY_CONTACT}
            </a>
            . We respond within one month.
          </p>
        ) : (
          <p>
            A contact address for privacy requests will be published here. Until
            then, please use the contact details given on our Contact page.
          </p>
        )}
      </LegalSection>
    </LegalPage>
  );
}
