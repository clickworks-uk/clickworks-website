import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { ServiceCarousel } from "@/components/ServiceCarousel";
import { Testimonials } from "@/components/Testimonials";

export const metadata: Metadata = {
  title: "Projects - Clickworks",
  description: "Selected work from Clickworks.",
};



export default function ProjectsPage() {
  return (
    <>
      <PageIntro
        title="Projects"
        lede="A selection of the work, and what it was built to do."
      />

      <ProjectCarousel />

      <div className="py-16 sm:py-24">
        <ServiceCarousel />
      </div>

      <Testimonials />
    </>
  );
}
