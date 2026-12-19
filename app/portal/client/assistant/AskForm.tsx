"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Sparkles } from "lucide-react";
import { ask } from "@/app/portal/client/assistant/actions";
import { initialAskState } from "@/app/portal/client/assistant/state";

/*
  The box a client types into.

  Deliberately a textarea and one button. The assistant's job is to take a
  sentence in somebody's own words — "what am I paying for and is any of it
  not working" — and do the reading. Making them pick a category first would
  hand the thinking back to them.
*/

const EXAMPLES = [
  "What am I paying for at the moment, and is anything not working?",
  "Chase whatever is outstanding on my invoices.",
  "Book me a catch-up next week and ask how search is going.",
];

export function AskForm({ disabled }: { disabled: boolean }) {
  const [state, formAction] = useActionState(ask, initialAskState);

  return (
    <form action={formAction} className="px-5 py-4">
      <label htmlFor="goal" className="sr-only">
        What do you need?
      </label>
      <textarea
        id="goal"
        name="goal"
        rows={3}
        disabled={disabled}
        placeholder="Ask for something in your own words…"
        className="w-full resize-y rounded-lg border border-line bg-paper px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none disabled:opacity-50"
      />

      {state.error ? (
        <p role="alert" className="mt-2 text-[13px] text-red-700">
          {state.error}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Submit disabled={disabled} />
        <p className="text-[12px] text-ink-muted">
          It reads your account on its own. It asks you before anything reaches us.
        </p>
      </div>

      {!disabled ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <li key={example}>
              <button
                type="button"
                onClick={(event) => {
                  const form = event.currentTarget.closest("form");
                  const field = form?.querySelector<HTMLTextAreaElement>("#goal");
                  if (field) {
                    field.value = example;
                    field.focus();
                  }
                }}
                className="rounded-full border border-line px-3 py-1 text-left pointer-coarse:min-h-11 text-[12px] text-ink-muted transition hover:border-ink hover:text-ink"
              >
                {example}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}

function Submit({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 pointer-coarse:min-h-11 text-[14px] font-medium text-paper transition hover:opacity-90 disabled:opacity-50"
    >
      <Sparkles className="h-4 w-4" aria-hidden="true" />
      {pending ? "Working on it…" : "Get it done"}
    </button>
  );
}
