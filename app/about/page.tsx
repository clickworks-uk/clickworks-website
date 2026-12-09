import type { Metadata } from "next";
import { ServiceSquares } from "@/components/ServiceSquares";
import { ServiceCarousel } from "@/components/ServiceCarousel";

export const metadata: Metadata = {
  title: "About Us - Clickworks",
  description: "Why Clickworks exists, and what we do.",
};

export default function AboutPage() {
  return (
    <>
      {/*
        The video frame that stood here is gone. Nothing has been dropped
        with it: there was no founder video to put in it, so it was an empty
        box. components/VideoFrame.tsx is still in the repo for when there
        is one.
      */}
      <ServiceSquares
        heading="What we do"
        lede="Every way we help businesses grow, and one way to start."
      />

      <div className="pb-16 sm:pb-24">
        <ServiceCarousel />
      </div>
    </>
  );
}
