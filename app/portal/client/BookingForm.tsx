"use client";

import { useActionState } from "react";
import { bookMeeting, type BookingResult } from "./actions";

const empty: BookingResult = {};

export function BookingForm() {
  const [state, formAction, pending] = useActionState(bookMeeting, empty);

  return (
    <form action={formAction} className="space-y-3 px-5 py-4">
      <div className="flex flex-wrap gap-3">
        <label className="min-w-[200px] flex-[2]">
          <span className="sr-only">What the meeting is about</span>
          <input
            name="subject"
            required
            placeholder="What would you like to talk about?"
            className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[15px] text-ink outline-none focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </label>
        <label className="min-w-[200px] flex-1">
          <span className="sr-only">Date and time</span>
          <input
            name="startsAt"
            type="datetime-local"
            required
            className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[15px] text-ink outline-none focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-ink px-6 py-2.5 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:justify-center text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {pending ? "Sending…" : "Request"}
        </button>
      </div>

      {state.error ? (
        <p role="alert" className="text-[13px] text-[#8c1d18]">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p role="status" className="text-[13px] text-[#1b5e30]">
          {state.ok}
        </p>
      ) : null}
      <p className="text-[12px] text-ink-muted">
        Half an hour, UK time. We will confirm it by email.
      </p>
    </form>
  );
}
