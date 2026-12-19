import { Play } from "lucide-react";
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
  /** Read out to screen readers, and shown on the empty frame. */
  label?: string;
  /** One line under the frame, if it needs explaining. */
  caption?: string;
  className?: string;
  /** False when the caller is already inside a Container. */
  contained?: boolean;
}) {
  const frame = (
    <div className={clsx("w-full", className)}>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-paper-soft">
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
          <div className="flex size-full flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full border border-line bg-paper">
              <Play className="size-5 text-ink-muted" aria-hidden="true" />
            </span>
            <p className="text-sm font-medium text-ink">{label}</p>
            <p className="max-w-[40ch] text-xs text-ink-muted">
              This space is reserved for a video. Drop the file into the site
              and it plays here.
            </p>
          </div>
        )}
      </div>

      {caption ? (
        <p className="mt-3 text-center text-xs text-ink-muted">{caption}</p>
      ) : null}
    </div>
  );

  return contained ? <Container>{frame}</Container> : frame;
}
