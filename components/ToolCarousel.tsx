import { Carousel } from "@/components/Carousel";
import { TOOLS } from "@/lib/tools";

/**
 * What we build with.
 *
 * Set in type rather than shown as logos: someone else's trademark needs
 * their permission, and the name plus what we use it for says more than a
 * logo does anyway. Every entry is something running in our own work —
 * see lib/tools.ts for why that rule is there.
 */
export function ToolCarousel() {
  if (TOOLS.length === 0) return null;

  return (
    <Carousel
      label="Tools we use"
      heading="What we build with"
      subheading="Every one of these is running in our own work, not a list of things we have heard of."
      arrowsPlacement="header"
      align="start"
    >
      {TOOLS.map((tool) => (
        <div
          key={tool.name}
          className="flex w-[clamp(220px,68vw,280px)] shrink-0 snap-start flex-col border border-line bg-paper-soft p-5"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
            {tool.kind}
          </p>
          <p className="mt-2 font-retro text-lg tracking-tight text-ink">
            {tool.name}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {tool.use}
          </p>
        </div>
      ))}
    </Carousel>
  );
}
