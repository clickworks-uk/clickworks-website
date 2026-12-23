import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { ServiceIcon } from "@/components/ServiceIcon";
import { SERVICE_SLIDES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services - Clickworks",
  description:
    "AI automation and integration, AI receptionist, booking systems, lead generation, invoice handling, CRM, web development, branding, social media, SEO and GEO, and automation audits.",
};

/*
  Every service as a tile: its dotted icon with the name underneath, set
  between hairlines like the rail on the home page. Each one opens the Get
  Started page with that service already chosen; a plain link, so it works
  without JavaScript too.
*/
export default function ServicesPage() {
  return (
    <Container className="max-w-5xl pt-14 sm:pt-20">
      <div className="text-center">
        <h1 className="font-retro text-3xl tracking-tight text-ink sm:text-5xl">
          How can we help you?
        </h1>
        <p className="mx-auto mt-4 max-w-[44ch] text-balance font-retro text-base leading-snug text-ink sm:text-xl">
          You&rsquo;re missing great opportunities due to your busy schedule,
          but we&rsquo;ve got you covered
        </p>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-3 sm:mt-14 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
        {SERVICE_SLIDES.map((service) => (
          <li key={service.slug} className="min-w-0 border-x border-t border-line">
            <a
              href={`/enquiry?service=${service.slug}`}
              className="flex h-full flex-col pb-8 text-center transition-colors hover:bg-paper-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <ServiceIcon src={service.image} className="h-[clamp(130px,30vw,180px)] px-4" />
              <span className="text-balance px-3 pt-1 text-base tracking-tight text-ink sm:text-lg">
                {service.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Container>
  );
}
