import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { PROJECTS, type Project } from "@/lib/content";

/**
 * The projects page: three to a row, each card opening that project's own
 * page rather than jumping straight out to the client's site.
 *
 * Three columns from sm up, so two rows of three on a normal screen and a
 * single column on a phone. The grid takes however many projects there
 * are — a row that is not full is a row that is not full, which is better
 * than padding it out with something that is not a client.
 */
export function ProjectGrid() {
  if (PROJECTS.length === 0) return null;

  return (
    <Container className="pb-20 sm:pb-28">
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((project) => (
          <li key={project.slug} className="min-w-0">
            <ProjectTile project={project} />
          </li>
        ))}
      </ul>
    </Container>
  );
}

function ProjectTile({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group relative flex aspect-4/5 w-full overflow-hidden rounded-2xl bg-ink shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      {project.photo ? (
        <Image
          src={project.photo}
          alt=""
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-br from-ink-soft via-ink to-black"
        />
      )}

      {project.photo && (
        <div aria-hidden="true" className="absolute inset-0 bg-black/45" />
      )}

      <div className="relative flex w-full flex-col items-center justify-end gap-3 p-6 text-center">
        {project.logo ? (
          <span className="relative block h-12 w-[72%]">
            <Image
              src={project.logo}
              alt={project.client}
              fill
              sizes="(max-width: 640px) 60vw, 240px"
              className="object-contain"
            />
          </span>
        ) : (
          <span className="block text-xl font-semibold tracking-tight text-white">
            {project.client}
          </span>
        )}

        {project.discipline && (
          <span className="block text-xs font-medium uppercase tracking-[0.14em] text-white/55">
            {project.discipline}
          </span>
        )}

        <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-white/80 transition-colors group-hover:text-white">
          View project
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
