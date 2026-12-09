import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/Container";
import { PageIntro } from "@/components/PageIntro";
import { SERVICE_SLIDES } from "@/lib/content";
import { clsx } from "@/lib/clsx";

export const metadata: Metadata = {
  title: "Services - Clickworks",
  description:
    "Web development, social media, branding, SEO, digital marketing, generative engine optimisation, consultation, graphic design, cyber security and software development.",
};

export default function ServicesPage() {
  return (
    <>
      <PageIntro
        title="All services"
        lede="Pick the one you need and tell us what you are trying to grow."
      />

      <Container className="pb-20 sm:pb-28">
        {/*
          Two large tiles to a row, each one its own panel with a gap between
          them rather than a ruled grid. Every third tile is dark, which
          gives the page a rhythm down the column instead of the flat wall a
          strict alternation produces at two columns wide.
        */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {SERVICE_SLIDES.map((service, index) => {
            const dark = index % 3 === 2;

            return (
              <li key={service.slug}>
                <article
                  className={clsx(
                    "flex h-full flex-col items-center px-6 pb-0 pt-12 text-center sm:px-10 sm:pt-16",
                    dark ? "bg-ink" : "bg-paper-soft",
                  )}
                >
                  <h2
                    className={clsx(
                      "text-balance text-2xl font-semibold tracking-tight sm:text-3xl",
                      dark ? "text-white" : "text-ink",
                    )}
                  >
                    {service.label}
                  </h2>

                  <p
                    className={clsx(
                      "mt-3 max-w-[32ch] text-balance text-sm leading-snug sm:text-base",
                      dark ? "text-white/65" : "text-ink-muted",
                    )}
                  >
                    {service.description}
                  </p>

                  <Link
                    href={`/enquiry?service=${service.slug}`}
                    className="mt-6 inline-flex items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    Learn more
                    <span className="sr-only"> about {service.label}</span>
                  </Link>

                  {service.image && (
                    /*
                      The artwork sits at the foot of the tile and is allowed
                      to run to the bottom edge, as the product shots do in
                      the reference. Inverted on the dark tiles, where the
                      halftone's black ink would otherwise disappear.
                    */
                    <Image
                      src={service.image}
                      alt=""
                      width={420}
                      height={420}
                      sizes="(max-width: 640px) 50vw, 260px"
                      className={clsx(
                        "mt-10 size-[clamp(120px,26vw,200px)] object-contain",
                        dark && "invert",
                      )}
                    />
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
