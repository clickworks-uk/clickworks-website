import Image from "next/image";
import { clsx } from "@/lib/clsx";

/*
  Felix's face: a soft orb of light on black. Decorative, since his name is
  always written beside it or on the button that holds it.
*/
export function FelixOrb({ className }: { className?: string }) {
  return (
    <Image
      src="/felix-orb.webp"
      alt=""
      width={640}
      height={640}
      sizes="(max-width: 640px) 70vw, 320px"
      className={clsx("rounded-full object-cover", className)}
    />
  );
}
