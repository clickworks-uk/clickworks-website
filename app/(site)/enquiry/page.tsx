import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { EnquiryBanner } from "@/components/EnquiryBanner";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Enquiry - Clickworks",
  description: "Tell us what is eating your team\u2019s time. Send Clickworks a short enquiry about automation, bookings, leads or your website.",
};

export default function EnquiryPage() {
  return (
    <>
      <EnquiryBanner />

      <Container className="max-w-3xl pb-20 sm:pb-28">
        <EnquiryForm />
      </Container>
    </>
  );
}
