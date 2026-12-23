import type { Metadata } from "next";
import { Container } from "@/components/Container";

export const metadata: Metadata = {
  title: "Projects - Clickworks",
  description: "Our projects are coming soon.",
};

/*
  Holding the projects back for now. The banner artwork, the project data
  and the per-project page are all still in the repository; the redirect in
  next.config.mjs keeps the latter out of sight until they return.
*/
export default function ProjectsPage() {
  return (
    <Container className="flex min-h-[55svh] flex-col items-center justify-center py-20 text-center">
      <h1 className="font-retro text-sm uppercase tracking-[0.2em] text-ink-muted">
        Projects
      </h1>
      <p className="mt-4 font-retro text-5xl uppercase leading-none tracking-tight text-ink sm:text-7xl">
        Coming soon
      </p>
    </Container>
  );
}
