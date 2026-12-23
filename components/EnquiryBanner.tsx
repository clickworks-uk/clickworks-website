import { Container } from "@/components/Container";

/*
  The top of the Get Started page: the header's moving picture, cut down to
  a banner, with the question on it.
*/
export function EnquiryBanner() {
  return (
    <div className="hero-sky px-5 py-10 sm:py-14">
      <Container>
        <h1 className="max-w-[18ch] font-retro text-3xl leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
          Not enough time to respond to enquiries?
        </h1>
      </Container>
    </div>
  );
}
