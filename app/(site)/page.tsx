import { Hero } from "@/components/Hero";
import { ServiceShowcase } from "@/components/ServiceShowcase";
import { VideoPanel } from "@/components/VideoPanel";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { MissionPanel } from "@/components/MissionPanel";

export default function Home() {
  return (
    <>
      <Hero />

      {/* Services under the header, then the video, then the work. */}
      <ServiceShowcase />

      <div className="py-16 sm:py-24">
        <VideoPanel label="Clickworks in a minute" />
      </div>

      <div className="pb-16 sm:pb-24">
        <ProjectCarousel />
      </div>

      <MissionPanel />
    </>
  );
}
