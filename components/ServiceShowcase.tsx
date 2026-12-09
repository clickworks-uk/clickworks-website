import Image from "next/image";
import Link from "next/link";
import { SERVICE_SLIDES, type ServiceSlide } from "@/lib/content";
import { clsx } from "@/lib/clsx";

/**
 * The services as a grid of large tiles, after apple.co.uk's home page:
 * two to a row, each one its own panel, alternating between the two greys
 * with a dark one for rhythm.
 *
 * Full-bleed with a hairline gap, so the tiles read as a wall rather than
 * as cards floating in a column.
 */
export function ServiceShowcase() {
  return (
    <section id="services" className="scroll-mt-20">
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
        {SERVICE_SLIDES.map((service, index) => (
          <li key={service.slug}>
            <ServiceTile
              service={service}
              // Every third tile dark. A strict alternation lines the dark
              // ones up in a column at two across, which reads as a stripe
              // rather than a rhythm.
              dark={index % 3 === 1}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ServiceTile({
  service,
  dark,
}: {
  service: ServiceSlide;
  dark: boolean;
}) {
  return (
    <article
      className={clsx(
        // Same proportions as the services page: a tight stack at the
        // top, artwork filling the space below.
        "flex h-full flex-col items-center px-6 pb-12 pt-10 text-center sm:pb-16 sm:pt-14",
        dark ? "bg-ink" : "bg-paper-soft",
      )}
    >
      <h3
        className={clsx(
          "text-balance text-2xl font-semibold tracking-tight sm:text-3xl",
          dark ? "text-white" : "text-ink",
        )}
      >
        {service.label}
      </h3>

      <p
        className={clsx(
          "mt-2 max-w-[34ch] text-balance text-sm leading-snug sm:text-base",
          dark ? "text-white/65" : "text-ink-muted",
        )}
      >
        {service.description}
      </p>

      <Link
        href={`/enquiry?service=${service.slug}`}
        className="mt-5 inline-flex items-center justify-center rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Learn more
        <span className="sr-only"> about {service.label}</span>
      </Link>

      {service.image && (
        <Image
          src={service.image}
          alt=""
          width={420}
          height={420}
          sizes="(max-width: 640px) 50vw, 240px"
          className={clsx(
            "mt-10 size-[clamp(140px,26vw,250px)] object-contain",
            // The halftone is black ink; on a dark tile it has to flip.
            dark && "invert",
          )}
        />
      )}
    </article>
  );
}
