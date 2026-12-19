import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { PROJECTS, projectBySlug } from "@/lib/content";
import { ENQUIRY_HREF } from "@/lib/links";

/*
  One project's page.

  It renders what is actually known about the work and says so plainly
  where the write-up has not been done yet. The alternative — filling the
  space with invented outcomes under a real client's name — would be a
  claim about somebody else's business that nobody at that business made.
*/

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) return { title: "Project - Clickworks" };

  return {
    title: `${project.client} - Clickworks`,
    description:
      project.summary ?? `${project.client}, a Clickworks project.`,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const others = PROJECTS.filter((entry) => entry.slug !== project.slug);

  return (
    <>
      {/* The cover, with the client's mark over it. */}
      <section className="relative isolate flex min-h-[46svh] items-end overflow-hidden bg-ink sm:min-h-[56svh]">
        {project.photo ? (
          <Image
            src={project.photo}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-br from-ink-soft via-ink to-black"
          />
        )}
        {project.photo && (
          <div aria-hidden="true" className="absolute inset-0 bg-black/55" />
        )}

        <Container className="relative w-full pb-12 pt-24 sm:pb-16 sm:pt-28">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All projects
          </Link>

          <div className="mt-6 flex flex-col gap-4">
            {project.logo ? (
              <span className="relative block h-14 w-[220px] max-w-[70vw]">
                <Image
                  src={project.logo}
                  alt={project.client}
                  fill
                  sizes="220px"
                  className="object-contain object-left"
                />
              </span>
            ) : null}

            <h1 className="text-balance font-retro text-4xl leading-none tracking-tight text-white sm:text-6xl">
              {project.client}
            </h1>

            {project.discipline ? (
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/55">
                {project.discipline}
              </p>
            ) : null}
          </div>
        </Container>
      </section>

      <Container className="py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16">
          <div>
            {project.story?.length ? (
              <div className="space-y-4 text-base leading-relaxed text-ink-muted sm:text-lg">
                {project.story.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-paper-soft px-6 py-8">
                <h2 className="font-retro text-lg tracking-tight text-ink">
                  The write-up is still being put together
                </h2>
                <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-muted">
                  {project.summary ??
                    `We would rather leave this blank than describe work on ${project.client} that nobody there has signed off. The full case study goes here once it is written.`}
                </p>
                {project.href ? (
                  <p className="mt-4 text-sm text-ink-muted">
                    In the meantime, the live site is the best look at it.
                  </p>
                ) : null}
              </div>
            )}
          </div>

          <aside className="lg:pt-1">
            {project.delivered?.length ? (
              <>
                <h2 className="font-retro text-sm tracking-tight text-ink">
                  What we delivered
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {project.delivered.map((item) => (
                    <li key={item} className="border-b border-line pb-2">
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {project.href ? (
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-accent-strong"
              >
                Visit {project.client}
                <ArrowUpRight className="size-4" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}

            <div className="mt-8 border-t border-line pt-6">
              <p className="text-sm text-ink-muted">
                Want something like this for your business?
              </p>
              <Link
                href={ENQUIRY_HREF}
                className="mt-3 inline-flex items-center justify-center rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
              >
                Start an enquiry
              </Link>
            </div>
          </aside>
        </div>
      </Container>

      {others.length > 0 ? (
        <Container className="pb-20 sm:pb-28">
          <h2 className="font-retro text-sm tracking-tight text-ink">
            Other projects
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {others.map((entry) => (
              <li key={entry.slug}>
                <Link
                  href={`/projects/${entry.slug}`}
                  className="inline-flex rounded-full border border-line px-4 py-2 text-sm text-ink-muted transition-colors hover:border-ink hover:text-ink"
                >
                  {entry.client}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      ) : null}
    </>
  );
}
