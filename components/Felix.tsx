"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, ArrowUp, Phone, PhoneOff } from "lucide-react";
import { clsx } from "@/lib/clsx";
import { FelixBear } from "@/components/FelixBear";
import { COMPANY } from "@/lib/company";
import { FELIX_GREETING, FELIX_NAME, MAX_MESSAGE } from "@/lib/felix";

/*
  Felix, the assistant in the corner.

  Three states. Closed, he is a button. A few seconds after the page
  settles he leans out once with a greeting, which can be pushed back in
  without opening him — a thing that pops out and cannot be put away is an
  advert, not an offer of help. Open, he is a panel you can type into, and
  call if voice is connected.

  He is honest about what he is: the panel says "Clickworks' assistant", he
  is told never to claim to be a person, and when he is not configured the
  panel says so rather than sitting there failing silently.

  Nothing he says is typed by a human at the other end, so nothing in here
  is dressed up as one — no "someone is typing", no fake queue position.
*/

type Turn = { role: "user" | "assistant"; content: string };

/** Pops out this long after mount, once per browser session. */
const TEASE_AFTER_MS = 6000;
const TEASE_KEY = "clickworks-felix-teased";

export function Felix({
  voiceAgentId,
  configured,
}: {
  voiceAgentId: string;
  /** False until there is a key for the model to answer with. */
  configured: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [teasing, setTeasing] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [calling, setCalling] = useState(false);
  /*
    Set when the server says the failure is not going to fix itself — a
    rejected key, no credit, a model it cannot reach. The panel then stops
    offering a chat box, because the next question would fail the same way.
  */
  const [offline, setOffline] = useState(false);

  /* He can take a question only if he is set up and has not just failed. */
  const answering = configured && !offline;

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // The lean-out, once per session and never over an open panel.
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(TEASE_KEY) === "1";
    } catch {
      // Private window or blocked storage. Teasing once is no hardship.
    }
    if (dismissed || !answering) return;

    const id = setTimeout(() => setTeasing(true), TEASE_AFTER_MS);
    return () => clearTimeout(id);
  }, [answering]);

  const stopTeasing = useCallback(() => {
    setTeasing(false);
    try {
      window.sessionStorage.setItem(TEASE_KEY, "1");
    } catch {
      // Nothing to do: he simply leans out again next page load.
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 320);
    return () => clearTimeout(id);
  }, [open]);

  // Keep the newest message in view as it streams in.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns, busy]);

  // Abandon an answer in flight if the panel goes away.
  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;

    setError("");
    setDraft("");
    const next: Turn[] = [...turns, { role: "user", content: text }];
    setTurns([...next, { role: "assistant", content: "" }]);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/felix", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string; offline?: boolean }
          | null;
        if (payload?.offline) {
          setOffline(true);
          setTurns(turns);
          setDraft(text);
          return;
        }
        throw new Error(payload?.error ?? "Felix could not answer just then.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setTurns([...next, { role: "assistant", content: answer }]);
      }

      if (!answer.trim()) {
        setTurns(next);
        setError("Felix had nothing to say to that. Try asking another way.");
      }
    } catch (caught) {
      if ((caught as Error)?.name === "AbortError") return;
      setTurns(next);
      setError(
        caught instanceof Error
          ? caught.message
          : "Felix could not answer just then.",
      );
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  return (
    <>
      {/* ---- the lean-out ---- */}
      <div
        aria-hidden={!teasing || open}
        className={clsx(
          "fixed bottom-24 right-4 z-40 max-w-[min(20rem,calc(100vw-2rem))] sm:right-6",
          "transition-[opacity,translate,visibility] duration-500 ease-(--ease-out-soft)",
          "motion-reduce:transition-none",
          teasing && !open
            ? "visible translate-x-0 opacity-100"
            : "invisible pointer-events-none translate-x-6 opacity-0",
        )}
      >
        <div className="flex items-start gap-2 rounded-2xl border border-line bg-paper p-3 pr-2 shadow-soft">
          <Avatar className="size-8 shrink-0" />
          <p className="pt-1 text-sm leading-snug text-ink">
            {FELIX_GREETING}
          </p>
          <button
            type="button"
            onClick={stopTeasing}
            tabIndex={teasing && !open ? undefined : -1}
            aria-label={`Put ${FELIX_NAME} away`}
            className="-mt-0.5 shrink-0 rounded-full p-1.5 text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            stopTeasing();
            setOpen(true);
          }}
          tabIndex={teasing && !open ? undefined : -1}
          className="mt-2 w-full rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-soft transition-opacity hover:opacity-90"
        >
          Ask {FELIX_NAME}
        </button>
      </div>

      {/* ---- the panel ---- */}
      <div
        role="dialog"
        aria-modal="false"
        aria-label={`Chat with ${FELIX_NAME}, Clickworks' assistant`}
        aria-hidden={!open}
        className={clsx(
          "fixed bottom-20 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden sm:right-6",
          "h-[min(34rem,calc(100svh-7rem))] rounded-3xl border border-line bg-paper shadow-soft",
          "transition-[opacity,translate,visibility] duration-300 ease-(--ease-out-soft)",
          "motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-3 opacity-0",
        )}
      >
        {/* ---- head: who he is, and the call ---- */}
        <div className="relative flex shrink-0 flex-col items-center border-b border-line px-4 pb-4 pt-5">
          <div className="absolute right-3 top-3 flex items-center gap-1">
            <CallButton
              agentId={voiceAgentId}
              calling={calling}
              onToggle={() => setCalling((value) => !value)}
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              tabIndex={open ? undefined : -1}
              aria-label="Close"
              className="rounded-full p-2 text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink"
            >
              <X className="size-4" />
            </button>
          </div>

          <Avatar className="size-14" resting={busy} />
          <p className="mt-2 rounded-full bg-paper-soft px-3 py-1 text-sm font-medium text-ink">
            {FELIX_NAME}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {answering
              ? "Clickworks\u2019 assistant · not a human"
              : "Clickworks\u2019 assistant · not switched on yet"}
          </p>
        </div>

        {/* ---- the call, when one is running ---- */}
        {calling && voiceAgentId ? (
          <div className="shrink-0 border-b border-line bg-paper-soft px-4 py-3">
            <VoiceCall agentId={voiceAgentId} />
          </div>
        ) : null}

        {/* ---- the conversation ---- */}
        <div ref={logRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <Bubble from="felix">
            {answering ? (
              <>
                {FELIX_GREETING}. I know what Clickworks does and how we work.
                For anything about pricing or your own project, I will point
                you at the right place.
              </>
            ) : (
              <>
                I am not answering just yet — Clickworks is still setting me
                up. Send what you need and a person will come back to you.
              </>
            )}
          </Bubble>

          {/*
            Rather than a chat box that takes a question and then fails on
            it. A visitor who types into something that cannot reply has
            been wasted, and it reflects on the business, not on me.
          */}
          {!answering ? (
            <div className="flex flex-col gap-2 pt-1">
              <a
                href="/enquiry"
                className="inline-flex items-center justify-center rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-opacity hover:opacity-90"
              >
                Start an enquiry
              </a>
              <a
                href={`mailto:${COMPANY.contactEmail}`}
                className="inline-flex items-center justify-center rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
              >
                Email {COMPANY.contactEmail}
              </a>
            </div>
          ) : null}

          {turns.map((turn, index) => (
            <Bubble
              key={index}
              from={turn.role === "user" ? "you" : "felix"}
              pending={
                turn.role === "assistant" && turn.content === "" && busy
              }
            >
              {turn.content}
            </Bubble>
          ))}

          {error ? (
            <p role="alert" className="px-1 text-xs text-red-700">
              {error}{" "}
              <a href={`mailto:${COMPANY.contactEmail}`} className="underline">
                Email us instead
              </a>
              .
            </p>
          ) : null}
        </div>

        {/* ---- what you type ---- */}
        {answering ? (
        <form
          onSubmit={send}
          className="shrink-0 border-t border-line bg-paper px-3 py-3"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-paper-soft px-3 py-2">
            <label htmlFor="felix-input" className="sr-only">
              Ask {FELIX_NAME} a question
            </label>
            <textarea
              id="felix-input"
              ref={inputRef}
              rows={1}
              value={draft}
              maxLength={MAX_MESSAGE}
              tabIndex={open ? undefined : -1}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                // Enter sends, Shift+Enter is a new line. A chat box that
                // needs a mouse click to send is a form, not a chat box.
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(event as unknown as React.FormEvent);
                }
              }}
              placeholder="Ask anything…"
              className="max-h-28 min-h-[1.5rem] flex-1 resize-none bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || busy}
              tabIndex={open ? undefined : -1}
              aria-label="Send"
              className="mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-opacity hover:opacity-90 disabled:opacity-30"
            >
              <ArrowUp className="size-4" />
            </button>
          </div>
        </form>
        ) : null}
      </div>

      {/* ---- the button he lives behind ---- */}
      <button
        type="button"
        onClick={() => {
          stopTeasing();
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-label={open ? `Close ${FELIX_NAME}` : `Ask ${FELIX_NAME}`}
        className="fixed bottom-4 right-4 z-50 flex size-14 items-center justify-center rounded-full bg-ink text-paper shadow-soft transition-transform hover:scale-105 sm:right-6"
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <FelixBear className="size-9" />
        )}
      </button>
    </>
  );
}

function Avatar({
  className,
  resting = false,
}: {
  className?: string;
  resting?: boolean;
}) {
  return (
    <span
      className={clsx(
        "relative flex items-center justify-center overflow-hidden rounded-full bg-ink text-paper",
        className,
      )}
    >
      <FelixBear className="size-[76%]" resting={resting} />
    </span>
  );
}

function Bubble({
  from,
  pending,
  children,
}: {
  from: "you" | "felix";
  pending?: boolean;
  children: React.ReactNode;
}) {
  const mine = from === "you";

  return (
    <div className={clsx("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={clsx(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
          mine
            ? "rounded-br-md bg-ink text-paper"
            : "rounded-bl-md bg-paper-soft text-ink",
        )}
      >
        {pending ? (
          <span className="flex items-center gap-1" aria-label="Thinking">
            <Dot delay="0ms" />
            <Dot delay="150ms" />
            <Dot delay="300ms" />
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function Dot({ delay }: { delay: string }) {
  return (
    <span
      style={{ animationDelay: delay }}
      className="size-1.5 animate-bounce rounded-full bg-ink-muted motion-reduce:animate-none"
    />
  );
}

function CallButton({
  agentId,
  calling,
  onToggle,
}: {
  agentId: string;
  calling: boolean;
  onToggle: () => void;
}) {
  if (!agentId) {
    return (
      <span
        title="Voice calling is not connected yet"
        className="flex size-8 cursor-not-allowed items-center justify-center rounded-full text-ink-muted/40"
        aria-hidden="true"
      >
        <Phone className="size-4" />
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={calling ? "End the call" : `Call ${FELIX_NAME}`}
      className={clsx(
        "flex size-8 items-center justify-center rounded-full transition-colors",
        calling
          ? "bg-red-600 text-white hover:bg-red-700"
          : "text-ink-muted hover:bg-paper-soft hover:text-ink",
      )}
    >
      {calling ? <PhoneOff className="size-4" /> : <Phone className="size-4" />}
    </button>
  );
}

/*
  The voice call.

  ElevenLabs ship a custom element that does the whole conversation —
  microphone, turn-taking, speech — so this mounts theirs rather than
  rebuilding it. Their embed, verbatim from their docs, is the
  <elevenlabs-convai> element plus one script from unpkg.

  The agent id is a public value: their widget only works with agents that
  have authentication disabled, and the way to stop other sites using
  yours is the Allowlist in the agent's Security tab, not secrecy. Put
  getclickworks.com in it.
*/
const WIDGET_SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed";

function VoiceCall({ agentId }: { agentId: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (document.querySelector(`script[src="${WIDGET_SRC}"]`)) return;

    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.type = "text/javascript";
    script.onerror = () => setFailed(true);
    document.body.appendChild(script);
    // Deliberately not removed on unmount: the element is a custom element
    // registered globally, and tearing the script out would break a second
    // call in the same page view.
  }, []);

  if (failed) {
    return (
      <p className="text-xs text-ink-muted">
        The call could not start. Typing still works, or email us.
      </p>
    );
  }

  return (
    <elevenlabs-convai
      agent-id={agentId}
      variant="expanded"
      action-text={`Talk to ${FELIX_NAME}`}
      start-call-text="Start the call"
      end-call-text="End the call"
      listening-text="Listening…"
      speaking-text={`${FELIX_NAME} is speaking`}
    />
  );
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      /* Their custom element, so TypeScript will let us write it. */
      "elevenlabs-convai": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "agent-id"?: string;
        "signed-url"?: string;
        variant?: string;
        "action-text"?: string;
        "start-call-text"?: string;
        "end-call-text"?: string;
        "listening-text"?: string;
        "speaking-text"?: string;
      };
    }
  }
}
