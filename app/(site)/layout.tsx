import { SiteHeader, SiteFooter, SiteEnquiry } from "@/components/SiteChrome";
import { CookieConsent } from "@/components/CookieConsent";
import { StructuredData } from "@/components/StructuredData";
import { Felix } from "@/components/Felix";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { voiceAgentId } from "@/lib/felix";
import { TRACKING_ENABLED } from "@/lib/company";

/*
  The public site's chrome. It lives here rather than in the root layout
  because the portal is not a marketing page: a signed-in client should not
  be offered a live chat bubble and a footer full of service links while
  they are looking at an invoice.
*/
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <StructuredData />
      <SiteHeader />
      <main id="main">
        {children}
        <SiteEnquiry />
      </main>
      <SiteFooter />
      {/*
        Only when something is set that needs consent. A cookie notice on a
        site that sets no cookies is itself a misleading statement, and the
        privacy and cookie policies both say plainly that none are set.
        Flipping TRACKING_ENABLED brings it back with the scripts it is for.
      */}
      {TRACKING_ENABLED && <CookieConsent />}
      {/*
        Felix. The agent id is read on the server and handed down, so the
        component stays a plain client component and the page does not have
        to know whether voice is connected.
      */}
      <WhatsAppButton />
      <Felix voiceAgentId={voiceAgentId()} />
    </>
  );
}
