import { SiteHeader, SiteFooter, SiteEnquiry } from "@/components/SiteChrome";
import { CookieConsent } from "@/components/CookieConsent";
import { CookieButton } from "@/components/CookieButton";
import { StructuredData } from "@/components/StructuredData";
import { Felix } from "@/components/Felix";
import { voiceAgentId } from "@/lib/felix";
import { COOKIE_BANNER, FELIX_ENABLED } from "@/lib/company";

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
      {COOKIE_BANNER && <CookieConsent />}
      {COOKIE_BANNER && <CookieButton />}
      {/*
        Felix. The agent id is read on the server and handed down, so the
        component stays a plain client component and the page does not have
        to know whether voice is connected.
      */}
      {FELIX_ENABLED && <Felix voiceAgentId={voiceAgentId()} />}
    </>
  );
}
