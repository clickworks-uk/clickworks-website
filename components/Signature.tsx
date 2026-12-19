import Image from "next/image";
import { Container } from "@/components/Container";

/*
  The sign-off under the About copy.

  Two ways to fill it, and it is deliberately empty rather than invented
  until one of them is used: drop a transparent PNG at
  /public/about/signature.png and set IMAGE below, or set NAME and ROLE and
  it typesets instead. A signature is somebody's actual mark, so the one
  thing this will not do is draw a plausible-looking squiggle and present
  it as theirs.
*/

/** e.g. "/about/signature.png". Empty until the real one is added. */
const IMAGE = "";
const IMAGE_WIDTH = 220;
const IMAGE_HEIGHT = 80;

/** Used when there is no image. Both empty renders the reserved space. */
const NAME = "";
const ROLE = "Founder, Clickworks";

export function Signature({ contained = true }: { contained?: boolean }) {
  const block = (
    <div className="max-w-sm">
      {IMAGE ? (
        <Image
          src={IMAGE}
          alt={NAME ? `${NAME}, signature` : "Signature"}
          width={IMAGE_WIDTH}
          height={IMAGE_HEIGHT}
          className="h-auto w-[180px] sm:w-[220px]"
        />
      ) : NAME ? (
        <p className="font-retro text-2xl tracking-tight text-ink sm:text-3xl">
          {NAME}
        </p>
      ) : (
        <div
          className="flex h-16 w-[200px] items-end border-b border-dashed border-line"
          aria-hidden="true"
        />
      )}

      <p className="mt-2 text-sm text-ink-muted">{ROLE}</p>
    </div>
  );

  return contained ? <Container>{block}</Container> : block;
}
