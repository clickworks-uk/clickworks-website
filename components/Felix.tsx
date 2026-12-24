"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, ArrowUp, Phone, PhoneOff } from "lucide-react";
import { clsx } from "@/lib/clsx";
import { FelixOrb } from "@/components/FelixOrb";
import { FelixCall, unlockAudio } from "@/components/FelixCall";
import { COMPANY, WHATSAPP_HREF } from "@/lib/company";
import { FELIX_GREETING, FELIX_NAME, MAX_MESSAGE } from "@/lib/felix";

/*
  Felix, the assistant in the corner.

  Three states. Closed, he is a button. A few seconds after the page
  settles he leans out once with a greeting, which can be pushed back in
  without opening him — a thing that pops out and cannot be put away is an
  advert, not an offer of help. Open, he is a panel you can type into, and
  call if voice is connected.

  He is honest about what he is: the panel says "AI Assistant" under his
  name. Without an API key his answers come from lib/felix-answers.ts,
  which costs nothing to run.

  Nothing he says is typed by a human at the other end, so nothing in here
  is dressed up as one — no "someone is typing", no fake queue position.
*/

type Turn = { role: "user" | "assistant"; content: string };

/** Leans out this long after the page loads, stays, then tucks back in. */
const TEASE_AFTER_MS = 3000;
const TEASE_FOR_MS = 8000;

const STARTERS = ["How do you work?", "What can you do for me?", "What does it cost?"];

export function Felix({ voiceAgentId }: { voiceAgentId: string }) {
  const [open, setOpen] = useState(false);
  const [teasing, setTeasing] = useState(false);
  const [held, setHeld] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [calling, setCalling] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // The lean-out, once per page load.
  useEffect(() => {
    const id = setTimeout(() => setTeasing(true), TEASE_AFTER_MS);
    return () => clearTimeout(id);
  }, []);

  // And back in again. Held while the pointer or the keyboard is on it, so
  // it cannot slide away from under somebody who is about to press it.
  useEffect(() => {
    if (!teasing || held) return;
    const id = setTimeout(() => setTeasing(false), TEASE_FOR_MS);
    return () => clearTimeout(id);
  }, [teasing, held]);

  const stopTeasing = useCallback(() => setTeasing(false), []);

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

  // Closing the panel hangs up, which turns the microphone off.
  useEffect(() => {
    if (!open) setCalling(false);
  }, [open]);

  // Abandon an answer in flight if the panel goes away.
  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    await ask(draft);
  }

  async function ask(question: string): Promise<string | null> {
    const text = question.trim();
    if (!text || busy) return null;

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
          | { error?: string }
          | null;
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
        return null;
      }
      return answer;
    } catch (caught) {
      if ((caught as Error)?.name === "AbortError") return null;
      setTurns(next);
      setError(
        caught instanceof Error
          ? caught.message
          : "Felix could not answer just then.",
      );
      return null;
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  return (
    <>
      {/* ---- the lean-out ---- */}
      <div
        data-felix-teaser
        aria-hidden={!teasing || open}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        className={clsx(
          "fixed bottom-[calc(5.5rem+var(--banner-h,0px))] right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-1 sm:right-6",
          "rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-1.5 shadow-soft",
          "origin-bottom-right transition-[opacity,translate,scale,visibility] duration-500 ease-(--ease-out-soft)",
          "motion-reduce:transition-none",
          teasing && !open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none translate-y-6 scale-50 opacity-0",
        )}
      >
        <button
          type="button"
          onClick={() => {
            stopTeasing();
            setOpen(true);
          }}
          className="flex min-h-11 items-center gap-2.5 rounded-full pr-2 text-left"
        >
          <Avatar className="size-9 shrink-0" />
          <span className="text-sm leading-snug text-ink">
            Wanna see how we work?{" "}
            <span className="block font-semibold">Talk to {FELIX_NAME}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={stopTeasing}
          aria-label={`Put ${FELIX_NAME} away`}
          className="shrink-0 rounded-full p-2 text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* ---- the panel ---- */}
      <div
        role="dialog"
        aria-modal="false"
        aria-label={`Chat with ${FELIX_NAME}, Clickworks' assistant`}
        aria-hidden={!open}
        className={clsx(
          "fixed bottom-[calc(5rem+var(--banner-h,0px))] right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden sm:right-6",
          "h-[min(34rem,calc(100svh-7rem-var(--banner-h,0px)))] rounded-3xl border border-line bg-paper shadow-soft",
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
              open={open}
              calling={calling}
              onToggle={() => {
                // Sound has to be started by the tap itself.
                if (!calling && !voiceAgentId) audioRef.current = unlockAudio();
                setCalling((value) => !value);
              }}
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
          <p className="mt-2 font-retro [font-synthesis:none] text-xl uppercase leading-none tracking-[0.12em] text-ink">
            {FELIX_NAME}
          </p>
          {/* Says plainly that there is no person on the other end. */}
          <p className="mt-2 font-retro [font-synthesis:none] text-[11px] uppercase leading-none tracking-[0.35em] text-ink-muted">
            AI Assistant
          </p>
        </div>

        {/* ---- the voice service's own call, if one is connected ---- */}
        {calling && voiceAgentId ? (
          <div className="shrink-0 border-b border-line bg-paper-soft px-4 py-3">
            <VoiceCall agentId={voiceAgentId} />
          </div>
        ) : null}

        {/* ---- the conversation ---- */}
        <div ref={logRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <Bubble from="felix">
            {FELIX_GREETING}. I know what Clickworks does and how we work. For
            anything about pricing or your own project, I will point you at the
            right place.
          </Bubble>

          {turns.length === 0 ? (
            <div className="flex flex-wrap gap-2">
              {STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  tabIndex={open ? undefined : -1}
                  onClick={() => void ask(starter)}
                  className="min-h-11 rounded-full border border-line px-3.5 text-sm text-ink transition-colors hover:border-ink"
                >
                  {starter}
                </button>
              ))}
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
              {turn.role === "assistant" ? linked(turn.content) : turn.content}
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
      </div>

      {/* ---- the call, over the whole screen ---- */}
      {calling && !voiceAgentId && audioRef.current ? (
        <FelixCall
          audio={audioRef.current}
          onAsk={ask}
          onEnd={() => setCalling(false)}
        />
      ) : null}

      {/* ---- the button he lives behind ---- */}
      <button
        type="button"
        onClick={() => {
          stopTeasing();
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-label={open ? `Close ${FELIX_NAME}` : `Ask ${FELIX_NAME}`}
        // Closed he is just the orb, with nothing behind it. Open, the
        // button needs a face of its own for the cross to sit on.
        className={clsx(
          "fixed bottom-[calc(1rem+var(--banner-h,0px))] right-4 z-50 flex size-14 items-center justify-center rounded-full transition-transform hover:scale-105 sm:right-6",
          open && "border border-line bg-paper text-ink shadow-soft",
        )}
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <FelixOrb className="size-16 max-w-none" />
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
        "relative flex items-center justify-center",
        className,
      )}
    >
      <FelixOrb className={clsx("size-full", resting && "animate-pulse motion-reduce:animate-none")} />
    </span>
  );
}

/** Page paths, the email address and the WhatsApp number, made clickable. */
function linked(text: string): React.ReactNode[] {
  const pattern = new RegExp(
    `((?<![\\w/])/(?:enquiry|resources|projects|services|privacy|about)[\\w/?=-]*|${COMPANY.contactEmail.replace(/\./g, "\\.")}|${COMPANY.whatsapp.replace("+", "\\+")})`,
    "g",
  );
  return text.split(pattern).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <a
        key={index}
        {...(part === COMPANY.whatsapp
          ? { href: WHATSAPP_HREF, target: "_blank", rel: "noopener noreferrer" }
          : { href: part.startsWith("/") ? part : `mailto:${part}` })}
        className="font-semibold underline underline-offset-2"
      >
        {part}
      </a>
    ),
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
  open,
  calling,
  onToggle,
}: {
  open: boolean;
  calling: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      tabIndex={open ? undefined : -1}
      aria-label={calling ? "End the call" : `Call ${FELIX_NAME}`}
      className={clsx(
        "flex size-8 items-center justify-center rounded-full transition-colors pointer-coarse:size-11",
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
