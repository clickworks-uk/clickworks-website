import { clsx } from "@/lib/clsx";

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    /*
      min-w-0 for the same reason it is on the header's first child, one
      level up: a grid or flex item is min-width:auto by default, so it
      refuses to shrink below its widest unbreakable content. A panel
      holding a long task title then widened its grid column past the
      screen, and the `truncate` inside never got the chance to do its job.
    */
    <section
      className={clsx(
        "min-w-0 rounded-2xl border border-line bg-paper shadow-soft",
        className,
      )}
    >
      <header className="flex flex-wrap items-start gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-retro text-[16px] tracking-tight text-ink">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>
          ) : null}
        </div>
        {/*
          Action links are small text by design. On a touch screen that is
          a target a thumb misses, so they get a 44px box here rather than
          at each of the dozen call sites — and only on a coarse pointer,
          so the desktop panel header is unchanged.
        */}
        {action ? (
          <div className="pointer-coarse:[&_a]:inline-flex pointer-coarse:[&_a]:min-h-11 pointer-coarse:[&_a]:items-center pointer-coarse:[&_button]:inline-flex pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_button]:items-center">
            {action}
          </div>
        ) : null}
      </header>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-5 py-8 text-center text-[13px] text-ink-muted">
      {children}
    </p>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper px-5 py-4">
      <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">
        {label}
      </p>
      <p className="mt-1.5 text-[26px] font-semibold tracking-tight text-ink">
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-[12px] text-ink-muted">{hint}</p> : null}
    </div>
  );
}

const BADGES: Record<string, string> = {
  todo: "bg-paper-soft text-ink-muted",
  in_progress: "bg-[#e7f0fe] text-[#0750b8]",
  blocked: "bg-[#fdeceb] text-[#8c1d18]",
  done: "bg-[#e8f5ec] text-[#1b5e30]",
  active: "bg-[#e8f5ec] text-[#1b5e30]",
  paused: "bg-paper-soft text-ink-muted",
  finished: "bg-paper-soft text-ink-muted",
  sent: "bg-[#fff4e5] text-[#8a5300]",
  paid: "bg-[#e8f5ec] text-[#1b5e30]",
  void: "bg-paper-soft text-ink-muted",
  requested: "bg-[#fff4e5] text-[#8a5300]",
  confirmed: "bg-[#e8f5ec] text-[#1b5e30]",
  cancelled: "bg-paper-soft text-ink-muted",
};

export function Badge({ status, label }: { status: string; label: string }) {
  return (
    <span
      className={clsx(
        "inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-medium",
        BADGES[status] ?? "bg-paper-soft text-ink-muted",
      )}
    >
      {label}
    </span>
  );
}
