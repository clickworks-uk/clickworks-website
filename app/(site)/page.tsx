import { Hero } from "@/components/Hero";
import { ServiceCarousel } from "@/components/ServiceCarousel";
import { MissionPanel } from "@/components/MissionPanel";

/*
  Scrolling off the hero: the services rail, the mission band, then the enquiry form the layout puts on every page.
*/
export default function Home() {
  return (
    <>
      <Hero />

      <div className="py-16 sm:py-24">
        <ServiceCarousel />
      </div>

      <MissionPanel />
    </>
  );
}
