import { Hero } from "@/components/Hero";
import { VideoPanel } from "@/components/VideoPanel";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { MissionPanel } from "@/components/MissionPanel";

/*
  Scrolling off the hero: the video, then the work, then the mission band.

  The services list used to sit between the hero and the video. It was the
  first thing under the header and it was a list of names — the video and
  the projects show what the names mean, so they lead instead. The full
  list is a click away in the nav and in the footer.
*/
export default function Home() {
  return (
    <>
      <Hero />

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
