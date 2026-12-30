import type { Metadata } from "next";
import { Container } from "@/components/Container";

export const metadata: Metadata = {
  title: "About Us - Clickworks",
  description: "Our About Us page is coming soon.",
};

/*
  Held back for now, the same way as Projects. The written page is in this
  file's git history, and the photo it used is still in public/about.
*/
export default function AboutPage() {
  return (
    <Container className="flex min-h-[55svh] flex-col items-center justify-center py-20 text-center">
      <h1 className="font-retro text-sm uppercase tracking-[0.2em] text-ink-muted">
        About Us
      </h1>
      <p className="mt-4 font-retro text-5xl uppercase leading-none tracking-tight text-ink sm:text-7xl">
        Coming soon
      </p>
    </Container>
  );
}
