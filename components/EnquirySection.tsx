import { Container } from "@/components/Container";
import { EnquiryForm } from "@/components/EnquiryForm";

/*
  The enquiry form at the foot of every page: a gradient banner asking the
  question, and the form on a grey panel under it.

  The colours run lilac, plum, then blue, after the design it was drawn
  from. The heading has a soft shadow because part of it sits over the
  palest stretch, where white alone would be hard to read.
*/
export function EnquirySection() {
  return (
    <section id="enquiry" aria-labelledby="enquiry-heading" className="scroll-mt-20 py-14 sm:py-20">
      <div
        className="px-5 py-10 sm:py-14"
        style={{
          background:
            "linear-gradient(105deg, #8d82c9 0%, #9c62a6 13%, #8a1453 28%, #4f0539 40%, #46177f 49%, #3f74d6 59%, #7f93f2 74%, #8fabf8 100%)",
        }}
      >
        <Container>
          <h2
            id="enquiry-heading"
            className="max-w-[18ch] font-retro text-3xl leading-tight tracking-tight text-white [text-shadow:0_1px_14px_rgba(25,0,40,0.65)] sm:text-4xl lg:text-5xl"
          >
            Not enough time to respond to enquiries?
          </h2>
        </Container>
      </div>

      <Container className="mt-10 sm:mt-14">
        <div className="mx-auto max-w-4xl bg-[#d7dee1] px-5 py-8 sm:px-12 sm:py-12">
          <EnquiryForm className="" />
        </div>
      </Container>
    </section>
  );
}
