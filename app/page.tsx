import { Hero } from "@/components/Hero";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { WelcomeFeatures } from "@/components/WelcomeFeatures";
import { Services } from "@/components/Services";
import { MissionPanel } from "@/components/MissionPanel";

export default function Home() {
  return (
    <>
      <Hero />

      {/* The projects rail, as it appears on the projects page. */}
      <div className="py-16 sm:py-24">
        <ProjectCarousel />
      </div>
      <WelcomeFeatures />
      <Services />
      <MissionPanel />
    </>
  );
}
