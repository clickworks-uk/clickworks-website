import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { SERVICE_SLIDES, type ServiceSlide } from "@/lib/content";
import { clsx } from "@/lib/clsx";

export const metadata: Metadata = {
  title: "Services - Clickworks",
  description:
    "Web development, social media, branding, SEO, digital marketing, generative engine optimisation, consultation, graphic design and cyber security.",
};

/*
  After the reference: the first services get a full-bleed panel each, and
  the rest pair up two to a row further down. Panels alternate between the
  two greys, with the occasional dark one, so the page has a rhythm rather
  than being one long flat column.
*/
const FULL_WIDTH = 3;

export default function ServicesPage() {
  const featured = SERVICE_SLIDES.slice(0, FULL_WIDTH);
  const rest = SERVICE_SLIDES.slice(FULL_WIDTH);

  return (
    <>
      <PageIntro
        title="All services"
        lede="Pick the one you need and tell us what you are trying to grow."
      />

      <div className="flex flex-col pb-20 sm:pb-28">
        {featured.map((service, index) => (
          <ServicePanel
            key={service.slug}
            service={service}
            tone={index === 1 ? "dark" : index % 2 === 0 ? "grey" : "light"}
            full
          />
        ))}

        {/* Flush, with the same hairline as the home grid. */}
        <div className="grid grid-cols-1 border-t border-line sm:grid-cols-2">
          {rest.map((service, index) => (
            <div
              key={service.slug}
              className="border-b border-line sm:odd:border-r"
            >
              <ServicePanel
                service={service}
                tone={
                  index % 3 === 1 ? "dark" : index % 2 === 0 ? "grey" : "light"
                }
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ServicePanel({
  service,
  tone,
  full = false,
}: {
  service: ServiceSlide;
  tone: "grey" | "light" | "dark";
  full?: boolean;
}) {
  const dark = tone === "dark";

  return (
    <section
      className={clsx(
        // Even padding with the stack centred: with no artwork below it
        // there is nothing to weight the panel towards the top.
        "flex h-full flex-col items-center justify-center px-6 text-center",
        full ? "py-20 sm:py-28" : "py-16 sm:py-20",
        tone === "grey" && "bg-paper-soft",
        tone === "light" && "bg-[#fbfbfd]",
        dark && "bg-ink",
      )}
    >
      <h2
        className={clsx(
          "text-balance font-semibold tracking-tight",
          full ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl",
          dark ? "text-white" : "text-ink",
        )}
      >
        {service.label}
      </h2>

      <p
        className={clsx(
          "mt-2 max-w-[36ch] text-balance leading-snug",
          full ? "text-base sm:text-lg" : "text-sm sm:text-base",
          dark ? "text-white/65" : "text-ink-muted",
        )}
      >
        {service.description}
      </p>

      {/*
        One button, not the reference's two. Its second is "Buy", and there
        is nothing here that a second button could do that the first does
        not — two pills to the same destination is decoration.
      */}
      <Link
        href={`/enquiry?service=${service.slug}`}
        className="mt-5 inline-flex items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Learn more
        <span className="sr-only"> about {service.label}</span>
      </Link>

    </section>
  );
}
