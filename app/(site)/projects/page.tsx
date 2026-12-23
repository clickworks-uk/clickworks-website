import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Projects - Clickworks",
  description: "Selected work from Clickworks.",
};

/*
  One banner per project, edge to edge. The artwork carries the client's
  name, so there is no heading on screen; the one here is for screen
  readers and search.
*/
export default function ProjectsPage() {
  return (
    <>
      <h1 className="sr-only">Projects</h1>
      <Link
        href="/projects/purus-clean"
        className="block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent"
      >
        <Image
          src="/projects/purus-clean-banner.webp"
          alt="Purus Clean cleaning solutions: view the project"
          width={1366}
          height={712}
          sizes="100vw"
          priority
          className="h-auto w-full"
        />
      </Link>
    </>
  );
}
