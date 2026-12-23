import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { SERVICE_SLIDES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services - Clickworks",
  description:
    "AI automation and integration, AI receptionist, booking systems, lead generation, invoice handling, CRM, web development, branding, social media, SEO and GEO, and automation audits.",
};

/*
  The services as a grid of black squares, three to a row. Each one goes to
  the form at the foot of the page with that service already chosen; a
  plain link, so it works without JavaScript too.
*/
export default function ServicesPage() {
  return (
    <Container className="max-w-4xl pt-14 sm:pt-20">
      <div className="text-center">
        <h1 className="font-retro text-3xl tracking-tight text-ink sm:text-5xl">
          How can we help you?
        </h1>
        <p className="mx-auto mt-4 max-w-[44ch] text-balance font-retro text-base leading-snug text-ink sm:text-xl">
          You&rsquo;re missing great opportunities due to your busy schedule,
          but we&rsquo;ve got you covered
        </p>
      </div>

      <ul className="mt-10 grid grid-cols-3 gap-3 sm:mt-14 sm:gap-8">
        {SERVICE_SLIDES.map((service) => (
          <li key={service.slug} className="min-w-0">
            <a
              href={`/services?service=${service.slug}#enquiry`}
              className="flex aspect-square items-center justify-center bg-black p-2 text-center transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent"
            >
              <span className="text-balance font-retro text-[13px] leading-snug text-white sm:text-xl">
                {service.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Container>
  );
}
