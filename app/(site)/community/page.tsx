import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Community - Clickworks",
  description: "Clickworks in the wild \u2014 clients, automations and what we are learning.",
};

export default function CommunityPage() {
  return (
    <>
      <PageIntro
        title="Community"
        lede="Clickworks in the wild — clients, automations and what we are learning."
      />
    </>
  );
}
