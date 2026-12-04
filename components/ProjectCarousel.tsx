import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Carousel } from "@/components/Carousel";
import { PROJECTS, type Project } from "@/lib/content";

/**
 * The projects rail. Cards take the testimonial card's shape and dark
 * treatment, so the two rails on the site read as one family.
 *
 * A card with an href is a link; one without is a plain card, because there
 * is nowhere honest for it to go yet.
 */
export function ProjectCarousel() {
  if (PROJECTS.length === 0) return null;

  return (
    <Carousel label="Projects" arrows={false}>
      {PROJECTS.map((project) => (
        <ProjectCard key={project.client} project={project} />
      ))}
    </Carousel>
  );
}

const CARD =
  "relative aspect-4/5 w-[clamp(190px,50vw,320px)] shrink-0 snap-start overflow-hidden bg-ink shadow-soft";

function ProjectCard({ project }: { project: Project }) {
  const face = (
    <>
      {project.photo ? (
        <Image
          src={project.photo}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, 320px"
          className="object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-br from-ink-soft via-ink to-black"
        />
      )}

      <div className="absolute inset-0 flex flex-col justify-between p-6">
        {/*
          Mirrors the play button on a testimonial card, so the two rails
          carry the same mark in the same corner. Only on cards that go
          somewhere: an arrow on a card that does not link is a lie.
        */}
        {project.href ? (
          <span className="ml-auto flex size-10 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-sm transition-colors group-hover:bg-white/25">
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 text-white"
              strokeWidth={2.25}
            />
          </span>
        ) : (
          <span />
        )}

        <div>
          {project.logo ? (
            /*
              Logos are white artwork, so they sit straight on the card
              rather than in a panel. Height-capped so a wide wordmark and a
              square mark end up looking the same weight.
            */
            <span className="relative block h-14 w-full">
              <Image
                src={project.logo}
                alt={project.client}
                fill
                sizes="(max-width: 640px) 50vw, 320px"
                className="object-contain object-left"
              />
            </span>
          ) : (
            <span className="block text-xl font-semibold tracking-tight text-white">
              {project.client}
            </span>
          )}

          {project.discipline && (
            <span className="mt-3 block text-xs font-medium uppercase tracking-[0.14em] text-white/55">
              {project.discipline}
            </span>
          )}

          {project.summary && (
            <span className="mt-2 block text-sm leading-snug text-white/70">
              {project.summary}
            </span>
          )}
        </div>
      </div>
    </>
  );

  if (!project.href) {
    return <article className={CARD}>{face}</article>;
  }

  const external = project.href.startsWith("http");

  return (
    <article className={`group ${CARD}`}>
      <a
        href={project.href}
        {...(external
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        aria-label={
          external
            ? `${project.client} (opens in a new tab)`
            : project.client
        }
        className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
      >
        <span className="sr-only">{project.client}</span>
      </a>
      {/*
        The link covers the card and sits above the artwork, so the whole
        card is the target; the face below it is not interactive.
      */}
      <div className="pointer-events-none">{face}</div>
    </article>
  );
}
