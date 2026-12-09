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
