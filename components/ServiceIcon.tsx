import Image from "next/image";
import { clsx } from "@/lib/clsx";

/*
  The dotted icon on a service tile. Decorative: the service's name is
  always written beside it.
*/
export function ServiceIcon({ src, className }: { src: string; className?: string }) {
  return (
    <span className={clsx("flex items-center justify-center", className)}>
      <Image
        src={src}
        alt=""
        width={420}
        height={420}
        sizes="(max-width: 640px) 42vw, 228px"
        className="size-[clamp(72px,18vw,110px)] object-contain"
      />
    </span>
  );
}
