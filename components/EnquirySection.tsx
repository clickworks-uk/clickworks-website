import { Container } from "@/components/Container";
import { EnquiryForm } from "@/components/EnquiryForm";

/*
  The enquiry form at the foot of every page: the question as a plain
  heading, and the form under it.
*/
export function EnquirySection() {
  return (
    <section id="enquiry" aria-labelledby="enquiry-heading" className="scroll-mt-20">
      <Container className="max-w-3xl pb-20 pt-14 sm:pb-28 sm:pt-20">
        <h2
          id="enquiry-heading"
          className="text-balance font-retro text-3xl leading-tight tracking-tight text-ink sm:text-4xl"
        >
          Not enough time to respond to enquiries?
        </h2>
        <EnquiryForm />
      </Container>
    </section>
  );
}
