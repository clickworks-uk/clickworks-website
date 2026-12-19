import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { ProjectGrid } from "@/components/ProjectGrid";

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

      <ProjectGrid />
    </>
  );
}
