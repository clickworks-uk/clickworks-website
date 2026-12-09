import { Hero } from "@/components/Hero";
import { WelcomeFeatures } from "@/components/WelcomeFeatures";
import { Services } from "@/components/Services";
import { MissionPanel } from "@/components/MissionPanel";

export default function Home() {
  return (
    <>
      <Hero />
      <WelcomeFeatures />
      <Services />
      <MissionPanel />
    </>
  );
}
