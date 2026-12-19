import { Container } from "@/components/Container";
import { clsx } from "@/lib/clsx";

/*
  A slot for a video.

  Until a file is dropped in, it renders the frame at the right size and
  says plainly that a video goes here. It does not pretend to be a player
  with nothing behind it, and it does not collapse to nothing — the point
  is to hold the space so the page below it does not jump when the real
  video arrives.

  Give it `src` (a file in /public, e.g. "/video/intro.mp4") and it becomes
  a real player: controls, no autoplay, no sound until asked. A `poster`
  is worth adding when there is one, because the first frame of a video is
  usually somebody mid-blink.
*/
export function VideoPanel({
  src,
  poster,
  label = "Video",
  caption,
  className,
  contained = true,
}: {
  src?: string;
  poster?: string;
  /** Read out to screen readers once there is a video to label. */
  label?: string;
  /** One line under the frame, if it needs explaining. */
  caption?: string;
  className?: string;
  /** False when the caller is already inside a Container. */
  contained?: boolean;
}) {
  const frame = (
    <div className={clsx("w-full", className)}>
      <div className="relative aspect-video w-full overflow-hidden border border-line bg-paper-soft">
        {src ? (
          <video
            className="size-full object-cover"
            controls
            preload="metadata"
            playsInline
            poster={poster}
            aria-label={label}
          >
            <source src={src} />
            Your browser cannot play this video.
          </video>
        ) : (
          /*
            An empty rectangle, and nothing else. A play button with no
            video behind it is a button that does not work, and a caption
            explaining the gap only draws the eye to it. The frame holds
            the space; the space says enough.
          */
          <div className="size-full" aria-hidden="true" />
        )}
      </div>

      {caption ? (
        <p className="mt-3 text-center text-xs text-ink-muted">{caption}</p>
      ) : null}
    </div>
  );

  return contained ? <Container>{frame}</Container> : frame;
}
