"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, ArrowUp } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { clsx } from "@/lib/clsx";

/**
 * The chat widget: a button in the bottom-right that opens a panel for
 * sending Clickworks a message.
 *
 * Deliberately not dressed as live chat. Nobody is sitting at a console at
 * the other end, so the panel says a real person replies by email rather
 * than showing a typing indicator and implying somebody is reading right
 * now. A widget that pretends to be staffed is worse than one that is
 * honest about being a message box.
 *
 * Rounded and light, after the reference: 1.25rem corners, a soft shadow,
 * grey fills and the blue pill for the one action.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const messageRef = useRef<HTMLTextAreaElement>(null);

  // After the transition, not during it: the panel is hidden by
  // `visibility` to keep its controls out of the tab order, and focus() on
  // something still visibility:hidden fails silently.
  useEffect(() => {
    if (!open || sent) return;
    const id = setTimeout(() => messageRef.current?.focus(), 320);
    return () => clearTimeout(id);
  }, [open, sent]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setError("");

    try {
      const response = await fetch("/api/message", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          body.error ??
            `Something went wrong. Please email ${COMPANY.contactEmail}.`,
        );
        return;
      }

      form.reset();
      setSent(true);
    } catch {
      setError(
        `We could not reach the server. Please email ${COMPANY.contactEmail}.`,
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
        aria-controls="chat-panel"
        aria-label={open ? "Close chat" : "Chat to us"}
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
        id="chat-panel"
        aria-hidden={!open}
        className={clsx(
          "fixed bottom-24 right-5 z-50 w-[min(21rem,calc(100vw-2.5rem))] overflow-hidden",
          "rounded-[1.25rem] border border-line bg-paper shadow-[0_12px_40px_rgba(0,0,0,0.18)]",
          "transition-[opacity,translate,visibility] duration-300 ease-(--ease-out-soft)",
          "motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <div className="bg-paper-soft px-5 py-4">
          <h2 className="text-sm font-semibold text-ink">Chat to us</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
            {sent
              ? "Message received."
              : "Send a message and a real person will reply by email."}
          </p>
        </div>

        {sent ? (
          <div className="px-5 py-6">
            <p role="status" className="text-sm leading-relaxed text-ink">
              Thanks — we have got that and will come back to you by email.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-4 text-sm font-medium text-accent underline underline-offset-4 hover:no-underline"
            >
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="px-5 py-5">
            <label htmlFor="chat-message" className="sr-only">
              Your message
            </label>
            <textarea
              id="chat-message"
              ref={messageRef}
              name="message"
              rows={3}
              required
              maxLength={2000}
              placeholder="What can we help with?"
              tabIndex={open ? undefined : -1}
              className="block w-full resize-none rounded-xl border border-line bg-paper-soft px-3.5 py-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />

            <label htmlFor="chat-email" className="sr-only">
              Your email address
            </label>
            <div className="mt-2.5 flex items-stretch gap-2">
              <input
                id="chat-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                tabIndex={open ? undefined : -1}
                className="min-w-0 flex-1 rounded-full border border-line bg-paper-soft px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Send message"
                tabIndex={open ? undefined : -1}
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-ink-muted"
              >
                <ArrowUp aria-hidden="true" className="size-4" />
              </button>
            </div>

            {/* Same trap as the other forms. */}
            <div aria-hidden="true" className="hidden">
              <label htmlFor="chat-website">Leave this field empty</label>
              <input
                id="chat-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <p role="status" className="sr-only">
              {sending ? "Sending your message…" : ""}
            </p>

            {error && (
              <p role="alert" className="mt-3 text-sm leading-snug text-[#b3261e]">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </>
  );
}
