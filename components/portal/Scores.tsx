import Link from "next/link";
import { Panel } from "@/components/portal/Panel";
import {
  gatherScores,
  formatScore,
  SCORE_WINDOW_DAYS,
  type Source,
} from "@/lib/portal/scores";

/*
  Performance, as headline numbers.

  Each source says what it is: connected and here are the numbers, not
  connected yet, not set up on this deployment, or connected but it would
  not answer. A tile of zeros would read as "you had no reach this month",
  which is a different and usually untrue statement.
*/
export async function Scores({
  clientId,
  connectHref,
  title = "Performance",
  description = `Last ${SCORE_WINDOW_DAYS} days.`,
  action,
}: {
  clientId: string;
  /** Where staff go to connect a source. Omitted for client users. */
  connectHref?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const sources = await gatherScores(clientId);

  return (
    <Panel title={title} description={description} action={action}>
      {/*
        No summary line for "nothing connected": every row below already
        says what its own source is doing, and saying it twice reads as a
        different, worse problem than the one there is.
      */}
      <ul>
        {sources.map((source) => (
          <li
            key={source.key}
            className="border-b border-line px-5 py-4 last:border-b-0"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-[13px] font-semibold tracking-tight text-ink">
                {source.name}
              </h3>
              {source.state === "ok" ? (
                <span className="truncate text-[12px] text-ink-muted">
                  {source.account}
                </span>
              ) : null}
            </div>

            {source.state === "ok" ? (
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                {source.scores.map((score) => (
                  <div key={score.label}>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                      {score.label}
                    </dt>
                    <dd className="mt-0.5 text-[22px] font-semibold tracking-tight text-ink">
                      {formatScore(score)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <Unavailable source={source} connectHref={connectHref} />
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Unavailable({
  source,
  connectHref,
}: {
  source: Source;
  connectHref?: string;
}) {
  if (source.state === "ok") return null;

  const message =
    source.state === "unconfigured"
      ? "Not set up on this deployment yet."
      : source.state === "disconnected"
        ? "Not connected yet."
        : source.message;

  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-muted">
      <span>{message}</span>
      {connectHref && source.state !== "unconfigured" ? (
        <Link
          href={connectHref}
          className="text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Connect
        </Link>
      ) : null}
    </p>
  );
}
