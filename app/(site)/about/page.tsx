import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/Container";
import { VideoPanel } from "@/components/VideoPanel";
import { Signature } from "@/components/Signature";

export const metadata: Metadata = {
  title: "About Us - Clickworks",
  description:
    "Why Clickworks exists, and how we automate and integrate businesses with AI.",
};

/*
  No page title by design. The video opens it, the photo and the argument
  carry it, and a heading reading "About Us" above a video would only be
  telling the visitor something the nav already told them.
*/
export default function AboutPage() {
  return (
    <>
      <div className="pt-12 sm:pt-16">
        <VideoPanel label="Who we are" />
      </div>

      <Container className="py-16 sm:py-24">
        {/*
          Photo and argument side by side from lg, stacked below it. The
          photo leads on a phone because a wall of text under a nav bar is
          the fastest way to lose somebody.
        */}
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-line bg-paper-soft lg:max-w-none">
            <Image
              src="/about/founder.webp"
              alt="A Clickworks call in progress at the office"
              width={1589}
              height={2383}
              sizes="(max-width: 1024px) 90vw, 42vw"
              className="h-auto w-full object-cover"
              priority
            />
          </div>

          <div>
            <h1 className="text-balance font-retro text-3xl leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
              AI is not coming. It is already running your competitors&rsquo;
              admin.
            </h1>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-muted sm:text-lg">
              <p>
                Every business runs on a pile of small, repeated jobs. Chasing
                the invoice. Re-typing the enquiry into the CRM. Writing the
                same follow-up for the fourth time this week. None of it is
                the work you started the business to do, and all of it still
                has to happen.
              </p>
              <p>
                That is the part software is now genuinely good at. Not
                replacing the people who know your customers, but taking the
                admin off them so they can get back to the customers. The
                difference between a business that has done this and one that
                has not is not a slightly tidier inbox — it is a team spending
                their day on the work that actually moves things, while
                everyone else is still copying and pasting.
              </p>
              <p>
                Automate the groundwork and you are not one step ahead. You are
                ten, because you get to spend your attention where it counts
                while the rest runs itself. That is what we build: the
                automations, the integrations and the systems underneath them,
                fitted to how your business already works rather than to how a
                piece of software wishes it did.
              </p>
            </div>

            <div className="mt-8">
              <Signature contained={false} />
            </div>
          </div>
        </div>
      </Container>

      <div className="pb-16 sm:pb-24">
        <VideoPanel label="How we work" />
      </div>
    </>
  );
}
