import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Container } from "@/components/Container";
import { ENQUIRY_HREF } from "@/lib/links";

export const metadata: Metadata = {
  title: "Services - Clickworks",
  description:
    "AI automation and integration, AI receptionist, booking systems, lead generation, invoice handling, CRM, web development, branding, social media, SEO and GEO, and automation audits.",
};

/*
  Cleared on purpose, ready for the real service pages.

  The panels that were here restated the one-liners already on the home
  page, so the page said nothing the visitor had not just read. Rather
  than leave a dead end, it points at the two things that do work: the
  home page's list, and the enquiry form.
*/
export default function ServicesPage() {
  return (
    <>
      <PageIntro
        title="All services"
        lede="The full write-ups are on their way."
      />

      <Container className="pb-24 sm:pb-32">
        <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-paper-soft px-6 py-10 text-center">
          <p className="text-base leading-relaxed text-ink-muted">
            We are rewriting this page properly — one page per service, what
            it involves and what you get. Until it is ready, the list on the
            home page is the short version.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={ENQUIRY_HREF}
              className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong"
            >
              Tell us what you need
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-line px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
            >
              See the list
            </Link>
          </div>
        </div>
      </Container>
    </>
  );
}
