import { LoginForm } from "@/app/portal/login/LoginForm";
import { CookieButton } from "@/components/CookieButton";
import { CookieConsent } from "@/components/CookieConsent";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteChrome";
import { COOKIE_BANNER } from "@/lib/company";

/*
  The sign-in screen both portals share: the site's bar, the moving gradient
  with the welcome on one side and the login pad on the other, and the site's
  footer. Both doors open onto the same sign-in, which sends each person to
  their own portal by the role on their account.
*/
const PORTALS = {
  team: { name: "Team Portal", other: { path: "/client", name: "client portal" } },
  client: { name: "Client Portal", other: { path: "/portal", name: "team portal" } },
} as const;

export function LoginScreen({ portal }: { portal: keyof typeof PORTALS }) {
  const { name, other } = PORTALS[portal];

  return (
    <>
      <Navbar account={{ href: other.path, label: `Go to the ${other.name}` }} />
      <main id="main">
        <section className="hero-sky hero-sky-lit">
          {/*
            Full width rather than the page container, so the welcome sits out
            towards the left edge. The right-hand padding matches the
            container's, which leaves the login pad in line with the footer.
          */}
          <div className="grid w-full content-center gap-10 px-5 py-14 sm:px-8 lg:min-h-[43rem] lg:grid-cols-[minmax(0,1fr)_28rem] lg:content-stretch lg:gap-16 lg:py-20 lg:pl-20 lg:pr-[max(2rem,calc((100%-72rem)/2+2rem))]">
            <div className="text-white lg:pt-4">
              <h1 className="font-retro text-[clamp(2rem,10vw,3rem)] leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
                Welcome to the
                <br />
                {name}
              </h1>
            </div>

            <div className="flex w-full max-w-md flex-col justify-center self-center rounded-[28px] bg-paper p-7 shadow-soft sm:p-10 lg:min-h-[20rem]">
              <LoginForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      {COOKIE_BANNER && <CookieConsent />}
      {COOKIE_BANNER && <CookieButton />}
    </>
  );
}
