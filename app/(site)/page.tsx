import { Hero } from "@/components/Hero";
import { VideoPanel } from "@/components/VideoPanel";
import { ServiceCarousel } from "@/components/ServiceCarousel";
import { MissionPanel } from "@/components/MissionPanel";

/*
  Scrolling off the hero: the video, the services rail, the mission band,
  then the enquiry form the layout puts on every page.
*/
export default function Home() {
  return (
    <>
      <Hero />

      <div className="py-16 sm:py-24">
        <VideoPanel label="Clickworks in a minute" />
      </div>

      <div className="pb-16 sm:pb-24">
        <ServiceCarousel />
      </div>

      <MissionPanel />
    </>
  );
}
