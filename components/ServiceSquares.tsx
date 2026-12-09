import Link from "next/link";
import { Container } from "@/components/Container";
import { SERVICE_SLIDES } from "@/lib/content";

/**
 * The services as large plain squares: name, a line about it, and a blue
 * button. No icons — the halftone marks live on the services page and the
 * rail, and at this size they would be the loudest thing on the panel.
 *
 * Two to a row rather than three, which is what makes the squares big.
 */
export function ServiceSquares({
  heading = "What we do",
  lede,
}: {
  heading?: string;
  lede?: string;
}) {
  return (
    <section id="services" className="scroll-mt-20 py-16 sm:py-24">
      <Container>
        <h2 className="text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {heading}
        </h2>
        {lede && (
          <p className="mt-4 max-w-2xl text-base leading-snug text-ink-muted sm:text-lg">
            {lede}
          </p>
        )}

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_SLIDES.map((service) => (
            <li key={service.slug}>
              {/*
                The square is the card, not the link: the button is the one
                thing to click, so the whole tile being clickable as well
                would give a keyboard user two stops for one destination.
              */}
              <div className="flex aspect-square flex-col items-start justify-between border border-line bg-paper-soft p-7 transition-colors hover:bg-paper-soft/60 sm:p-8">
                <div>
                  <h3 className="text-balance text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                    {service.label}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                    {service.description}
                  </p>
                </div>

                <Link
                  href={`/enquiry?service=${service.slug}`}
                  className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  Learn more
                  <span className="sr-only"> about {service.label}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
