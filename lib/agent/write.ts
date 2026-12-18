import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, invoices, tasks } from "@/lib/db/schema";
import { dateAndTime } from "@/lib/portal/format";
import { INPUTS, type ToolName } from "@/lib/agent/tools";

/*
  The writes.

  Three things reach the Clickworks team, and all three are additive: a task
  on the team's board, or a meeting marked "requested" for them to confirm.
  Nothing here edits or deletes something the client did not create through
  this assistant, and nothing sends an email, a message or a payment. That
  is deliberate: the blast radius of a wrong approval should be one row a
  human then reads.

  Each one returns what it created so the step can be undone. "Undo" here
  means what a person would mean: the task disappears from the team's board,
  the meeting request is cancelled. Nothing is destroyed that would lose the
  record — the step itself stays in the run log, marked undone.
*/

export type WriteTool = Extract<
  ToolName,
  "send_request" | "request_meeting" | "query_invoice"
>;

export type WriteOutcome = {
  /** What the client is told happened. */
  result: string;
  /** How to take it back: "task:<id>" or "booking:<id>". */
  undoRef: string;
};

/*
  A proposed step, rendered for the client before they decide.

  The title is one line for the list; the detail is the whole thing, so an
  approval is an approval of the actual words that will be sent, not of a
  summary of them.
*/
export function describe(
  tool: WriteTool,
  input: unknown,
): { title: string; detail: string } {
  switch (tool) {
    case "send_request": {
      const { subject, body } = INPUTS.send_request.parse(input);
      return {
        title: `Send your account manager: “${subject}”`,
        detail: body,
      };
    }
    case "request_meeting": {
      const { subject, date, time, minutes, notes } =
        INPUTS.request_meeting.parse(input);
      const starts = londonTime(date, time);
      return {
        title: `Request a ${minutes}-minute meeting: “${subject}”`,
        detail: [
          starts
            ? `When: ${dateAndTime(starts)}`
            : `When: ${date} at ${time} (could not be read as a real time)`,
          `Length: ${minutes} minutes`,
          notes.trim() ? `Notes for Clickworks: ${notes.trim()}` : "No notes.",
        ].join("\n"),
      };
    }
    case "query_invoice": {
      const { reference, question } = INPUTS.query_invoice.parse(input);
      return {
        title: `Raise a query on invoice ${reference}`,
        detail: question,
      };
    }
  }
}

export async function runWrite(
  tool: WriteTool,
  input: unknown,
  clientId: string,
  userId: string,
): Promise<WriteOutcome> {
  switch (tool) {
    case "send_request": {
      const { subject, body } = INPUTS.send_request.parse(input);
      const [row] = await db
        .insert(tasks)
        .values({
          clientId,
          title: `From the client: ${subject}`,
          detail: body,
          status: "todo",
        })
        .returning({ id: tasks.id });
      return {
        result: "Sent. It is on the Clickworks team's board now.",
        undoRef: `task:${row.id}`,
      };
    }

    case "request_meeting": {
      const { subject, date, time, minutes, notes } =
        INPUTS.request_meeting.parse(input);

      const startsAt = londonTime(date, time);
      if (!startsAt) {
        throw new Error(`${date} at ${time} is not a time I can read.`);
      }
      if (startsAt.getTime() < Date.now()) {
        throw new Error("That time has already passed, so it was not booked.");
      }

      const endsAt = new Date(startsAt.getTime() + minutes * 60_000);
      const [row] = await db
        .insert(bookings)
        .values({
          clientId,
          bookedById: userId,
          startsAt,
          endsAt,
          subject,
          notes: notes.trim() || null,
          // Requested, not confirmed. Clickworks confirms its own diary.
          status: "requested",
        })
        .returning({ id: bookings.id });

      return {
        result: `Requested for ${dateAndTime(startsAt)}. Clickworks will confirm it.`,
        undoRef: `booking:${row.id}`,
      };
    }

    case "query_invoice": {
      const { reference, question } = INPUTS.query_invoice.parse(input);

      /*
        Check the invoice is this client's own before quoting it at the
        team. The model read the reference out of get_invoices, which is
        already scoped — but a tool that trusts its arguments because of
        where they probably came from is a tool waiting to be wrong.
      */
      const [invoice] = await db
        .select({ id: invoices.id, description: invoices.description })
        .from(invoices)
        .where(
          and(eq(invoices.clientId, clientId), eq(invoices.reference, reference)),
        )
        .limit(1);

      if (!invoice) {
        throw new Error(
          `There is no invoice ${reference} on this account, so nothing was raised.`,
        );
      }

      const [row] = await db
        .insert(tasks)
        .values({
          clientId,
          title: `Invoice query: ${reference}`,
          detail: `${invoice.description}\n\nThe client asks: ${question}`,
          status: "todo",
        })
        .returning({ id: tasks.id });

      return {
        result: `Raised against ${reference}. The team will come back to you.`,
        undoRef: `task:${row.id}`,
      };
    }
  }
}

/**
 * Take back what a step created.
 *
 * Scoped to the client, so a reference that somehow pointed at another
 * company's row would find nothing rather than delete it.
 */
export async function undo(
  undoRef: string,
  clientId: string,
): Promise<string> {
  const [kind, id] = undoRef.split(":");

  if (kind === "task") {
    const removed = await db
      .delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.clientId, clientId)))
      .returning({ id: tasks.id });
    return removed.length
      ? "Taken back. It is off the team's board."
      : "It was already gone — nothing to take back.";
  }

  if (kind === "booking") {
    const changed = await db
      .update(bookings)
      .set({ status: "cancelled" })
      .where(and(eq(bookings.id, id), eq(bookings.clientId, clientId)))
      .returning({ id: bookings.id });
    return changed.length
      ? "Cancelled. Clickworks will see it is no longer wanted."
      : "It was already gone — nothing to take back.";
  }

  throw new Error("That step did not create anything that can be taken back.");
}

/*
  A wall-clock date and time in Europe/London, as a real instant.

  Written out rather than reached for from a library because the portal has
  no date library, and because the bug this avoids is worth naming: reading
  "2026-07-14T14:30" as if it were UTC puts a July meeting an hour early,
  every year, only in summer. Asking the runtime what London's offset is on
  that date is the part that cannot be guessed.
*/
function londonTime(date: string, time: string): Date | null {
  const guess = new Date(`${date}T${time}:00Z`);
  if (Number.isNaN(guess.getTime())) return null;

  const offset = londonOffsetMinutes(guess);
  const corrected = new Date(guess.getTime() - offset * 60_000);

  // The offset can differ either side of a clock change; settle it once.
  const settled = londonOffsetMinutes(corrected);
  return settled === offset
    ? corrected
    : new Date(guess.getTime() - settled * 60_000);
}

/** How far ahead of UTC London is at that instant, in minutes. */
function londonOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    timeZoneName: "longOffset",
  }).formatToParts(at);

  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? "";
  // "GMT" in winter, "GMT+01:00" in summer.
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  if (!match) return 0;

  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3]));
}
