import Link from "next/link";
import {
  Check,
  X,
  Undo2,
  Eye,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { requireClient } from "@/lib/auth/guards";
import { assistantConfigured, getRun, listRuns } from "@/lib/agent/run";
import { Panel, Empty, Badge } from "@/components/portal/Panel";
import { PageHeader } from "@/components/portal/PageHeader";
import { dateAndTime } from "@/lib/portal/format";
import { AskForm } from "@/app/portal/client/assistant/AskForm";
import {
  approve,
  reject,
  takeBack,
} from "@/app/portal/client/assistant/actions";

/*
  The assistant.

  One page, because the thing it is replacing is one thing: working out what
  needs chasing and then chasing it. The run below the box is the whole of
  what it did — what it read, what it wants to do, and what is waiting on a
  decision. Nothing it did is hidden behind a summary.
*/

export const dynamic = "force-dynamic";

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ run?: string }>;
}) {
  const { clientId } = await requireClient();
  const { run: runParam } = await searchParams;

  const configured = assistantConfigured();
  const recent = await listRuns(clientId);
  const currentId = runParam ?? recent[0]?.id ?? null;
  const current = currentId ? await getRun(currentId, clientId) : null;

  return (
    <>
      <PageHeader
        title="Assistant"
        description="Ask for something in your own words. It reads your account, then asks before it acts."
      />

      {!configured ? (
        <div className="mb-6 flex gap-3 rounded-lg border border-line bg-paper-soft px-4 py-3.5">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
            aria-hidden="true"
          />
          <div>
            <p className="text-[14px] font-medium text-ink">
              The assistant is not switched on yet.
            </p>
            <p className="mt-1 text-[13px] text-ink-muted">
              Everything else on this page works. Once Clickworks connects it,
              what you ask for here will be read and prepared for you.
            </p>
          </div>
        </div>
      ) : null}

      <Panel title="What do you need?">
        <AskForm disabled={!configured} />
      </Panel>

      {current ? (
        <Panel className="mt-6" title={current.run.goal}>
          <div className="border-b border-line px-5 py-3">
            <RunStatus
              status={current.run.status}
              waiting={current.steps.some((step) => step.state === "proposed")}
            />
            {current.run.error ? (
              <p className="mt-2 text-[13px] text-red-700">{current.run.error}</p>
            ) : null}
          </div>

          {current.steps.length === 0 ? (
            <Empty>It has not done anything yet.</Empty>
          ) : (
            <ol>
              {current.steps.map((step) => (
                <li
                  key={step.id}
                  className="border-b border-line px-5 py-4 last:border-b-0"
                >
                  <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
                    <StepIcon kind={step.kind} state={step.state} />
                    <p className="min-w-0 flex-1 text-[14px] font-medium text-ink">
                      {step.title}
                    </p>
                    <Badge
                      status={BADGE_STATUS[step.state]}
                      label={STATE_WORDS[step.state]}
                    />
                  </div>

                  {step.detail ? (
                    <div className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-paper-soft px-3.5 py-3 text-[13px] text-ink">
                      {step.detail}
                    </div>
                  ) : null}

                  {step.result && step.state !== "proposed" ? (
                    <p className="mt-2 text-[13px] text-ink-muted">{step.result}</p>
                  ) : null}

                  {step.state === "proposed" ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <form action={approve}>
                        <input type="hidden" name="stepId" value={step.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 text-[13px] font-medium text-paper transition hover:opacity-90"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve
                        </button>
                      </form>
                      <form action={reject}>
                        <input type="hidden" name="stepId" value={step.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-1.5 text-[13px] font-medium text-ink transition hover:border-ink"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          No thanks
                        </button>
                      </form>
                    </div>
                  ) : null}

                  {step.state === "done" && step.undoRef ? (
                    <form action={takeBack} className="mt-3">
                      <input type="hidden" name="stepId" value={step.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 text-[13px] text-ink-muted underline underline-offset-4 transition hover:text-ink"
                      >
                        <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Take it back
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ol>
          )}

          {current.run.summary ? (
            <div className="border-t border-line px-5 py-4">
              <p className="whitespace-pre-wrap text-[14px] text-ink">
                {current.run.summary}
              </p>
            </div>
          ) : null}
        </Panel>
      ) : null}

      {recent.length > 1 ? (
        <Panel className="mt-6" title="Earlier">
          <ul>
            {recent
              .filter((entry) => entry.id !== currentId)
              .map((entry) => (
                <li key={entry.id} className="border-b border-line last:border-b-0">
                  <Link
                    href={`/portal/client/assistant?run=${entry.id}`}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 transition hover:bg-paper-soft"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink">
                        {entry.goal}
                      </p>
                      <p className="mt-0.5 text-[13px] text-ink-muted">
                        {dateAndTime(entry.createdAt)}
                      </p>
                    </div>
                    <Badge
                      status={RUN_BADGE[entry.status]}
                      label={RUN_WORDS[entry.status]}
                    />
                  </Link>
                </li>
              ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}

function RunStatus({ status, waiting }: { status: string; waiting: boolean }) {
  if (waiting) {
    return (
      <p className="flex items-center gap-2 text-[13px] text-ink">
        <Clock className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        Waiting on you. Nothing below has been sent.
      </p>
    );
  }

  return (
    <p className="text-[13px] text-ink-muted">{RUN_LINES[status] ?? status}</p>
  );
}

function StepIcon({ kind, state }: { kind: string; state: string }) {
  if (kind === "read") {
    return (
      <Eye className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
    );
  }
  if (state === "done") {
    return (
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
    );
  }
  if (state === "rejected" || state === "failed" || state === "undone") {
    return <X className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />;
  }
  return (
    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
  );
}

const STATE_WORDS: Record<string, string> = {
  proposed: "Needs you",
  done: "Done",
  rejected: "You said no",
  undone: "Taken back",
  failed: "Did not happen",
};

/* Reuses the Badge palette the rest of the portal already has. */
const BADGE_STATUS: Record<string, string> = {
  proposed: "requested",
  done: "paid",
  rejected: "cancelled",
  undone: "cancelled",
  failed: "blocked",
};

const RUN_WORDS: Record<string, string> = {
  thinking: "Working",
  waiting: "Needs you",
  done: "Finished",
  failed: "Stopped",
};

const RUN_BADGE: Record<string, string> = {
  thinking: "in_progress",
  waiting: "requested",
  done: "paid",
  failed: "blocked",
};

const RUN_LINES: Record<string, string> = {
  thinking: "Reading your account.",
  waiting: "Waiting on you.",
  done: "Finished.",
  failed: "Stopped before finishing.",
};
