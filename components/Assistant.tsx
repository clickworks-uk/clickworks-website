"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, ArrowUp } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { clsx } from "@/lib/clsx";

type Message = { role: "user" | "assistant"; content: string };

const GREETING =
  "Hello. Ask me anything about what Clickworks does, and I'll point you in the right direction.";

/**
 * The site assistant: a button in the bottom-right that opens a small chat
 * panel.
 *
 * The conversation is held in memory only. Nothing is stored, and a reload
 * starts a new one — which is also what the privacy policy says, so the two
 * have to change together.
 */
export function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  /*
    Focus the input when the panel opens, so it can be typed into straight
    away rather than needing a second click.

    After the transition, not during it: the panel is hidden by `visibility`
    so that its controls stay out of the tab order while closed, and calling
    focus() on something still visibility:hidden does nothing at all — it
    fails silently rather than throwing, which is how this went unnoticed
    until it was measured.
  */
  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 320);
    return () => clearTimeout(id);
  }, [open]);

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, sending]);

  // Escape closes it, from anywhere inside.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setDraft("");
    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          body.error ??
            `Something went wrong. Please email ${COMPANY.contactEmail}.`,
        );
        return;
      }

      setMessages([...next, { role: "assistant", content: body.reply }]);
    } catch {
      setError(
        `We could not reach the assistant. Please email ${COMPANY.contactEmail}.`,
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={open ? "Close the assistant" : "Ask the assistant"}
        className={clsx(
          "fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full",
          "bg-accent text-white shadow-soft transition-colors hover:bg-accent-strong",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
        )}
      >
        {open ? (
          <X aria-hidden="true" className="size-6" />
        ) : (
          <MessageCircle aria-hidden="true" className="size-6" />
        )}
      </button>

      <div
        id="assistant-panel"
        ref={panelRef}
        aria-hidden={!open}
        className={clsx(
          "fixed bottom-24 right-5 z-50 flex w-[min(22rem,calc(100vw-2.5rem))] flex-col",
          "max-h-[min(32rem,calc(100vh-9rem))] overflow-hidden border border-line bg-paper shadow-soft",
          "transition-[opacity,translate,visibility] duration-300 ease-(--ease-out-soft)",
          "motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold text-ink">Ask Clickworks</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Answers come from an AI assistant, not a person.
          </p>
        </div>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="flex-1 overflow-y-auto px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-ink-muted">{GREETING}</p>

          {messages.map((message, i) => (
            <div
              key={i}
              className={clsx(
                "mt-4 flex",
                message.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              <p
                className={clsx(
                  "max-w-[85%] whitespace-pre-wrap px-3.5 py-2.5 text-sm leading-relaxed",
                  message.role === "user"
                    ? "bg-accent text-white"
                    : "bg-paper-soft text-ink",
                )}
              >
                <span className="sr-only">
                  {message.role === "user" ? "You said: " : "Assistant said: "}
                </span>
                {message.content}
              </p>
            </div>
          ))}

          {sending && (
            <p className="mt-4 text-sm text-ink-muted">Thinking…</p>
          )}

          {error && (
            <p role="alert" className="mt-4 text-sm leading-snug text-[#b3261e]">
              {error}
            </p>
          )}
        </div>

        <form onSubmit={send} className="border-t border-line p-3">
          <div className="flex items-stretch gap-2">
            <label htmlFor="assistant-input" className="sr-only">
              Your message
            </label>
            <input
              id="assistant-input"
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              autoComplete="off"
              placeholder="Ask a question…"
              tabIndex={open ? undefined : -1}
              className="min-w-0 flex-1 border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label="Send"
              tabIndex={open ? undefined : -1}
              className="flex shrink-0 items-center justify-center bg-ink px-3.5 text-white transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:bg-ink-muted"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
