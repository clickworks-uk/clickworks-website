import { Hero } from "@/components/Hero";
import { ServiceShowcase } from "@/components/ServiceShowcase";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { MissionPanel } from "@/components/MissionPanel";

export default function Home() {
  return (
    <>
      <Hero />

      {/* Services first, then the projects rail under them. */}
      <ServiceShowcase />

      <div className="py-16 sm:py-24">
        <ProjectCarousel />
      </div>

      <MissionPanel />
    </>
  );
}
