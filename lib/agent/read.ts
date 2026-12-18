import {
  getClient,
  listBookings,
  listInvoices,
  listProducts,
} from "@/lib/portal/queries";
import { gatherScores } from "@/lib/portal/scores";
import { formatScore } from "@/lib/portal/scores";
import { money, shortDate, dateAndTime } from "@/lib/portal/format";
import type { ToolName } from "@/lib/agent/tools";

/*
  The reads.

  Every one takes the client id from the session and nothing from the model,
  so there is no argument the model could put another company's id into.
  They return plain text rather than JSON because the model reads it better
  that way, and because a human reading the run log sees the same words the
  model saw.

  Nothing here invents a number. Where a figure is genuinely unavailable —
  a connection not set up, a connection that has stopped answering — that is
  what it says. A zero would be a different claim, and a false one.
*/

export async function runRead(
  tool: Extract<
    ToolName,
    "get_services" | "get_invoices" | "get_meetings" | "get_performance"
  >,
  clientId: string,
): Promise<string> {
  switch (tool) {
    case "get_services":
      return services(clientId);
    case "get_invoices":
      return invoices(clientId);
    case "get_meetings":
      return meetings(clientId);
    case "get_performance":
      return performance(clientId);
  }
}

async function services(clientId: string): Promise<string> {
  const rows = await listProducts(clientId);
  if (rows.length === 0) {
    return "There are no services on this account yet.";
  }

  return rows
    .map((row) => {
      const fee =
        row.monthlyPence === null
          ? "no recurring fee recorded"
          : `${money(row.monthlyPence)} a month`;
      const started = row.startedOn
        ? `, started ${shortDate(row.startedOn)}`
        : "";
      const detail = row.detail ? ` — ${row.detail}` : "";
      return `${row.name}${detail} (${row.status}, ${fee}${started})`;
    })
    .join("\n");
}

async function invoices(clientId: string): Promise<string> {
  const rows = await listInvoices(clientId);
  if (rows.length === 0) return "There are no invoices on this account yet.";

  const lines = rows.map((row) => {
    const due = row.dueOn ? `due ${shortDate(row.dueOn)}` : "no due date";
    const paid = row.paidAt ? `, paid ${shortDate(row.paidAt)}` : "";
    return `${row.reference}: ${row.description} — ${money(
      row.amountPence,
      row.currency,
    )}, ${row.status}, ${due}${paid}`;
  });

  const owing = rows.filter((row) => row.status === "sent");
  const owed = owing.reduce((sum, row) => sum + row.amountPence, 0);
  lines.push(
    owing.length === 0
      ? "Nothing is currently outstanding."
      : `Outstanding: ${money(owed)} across ${owing.length} invoice${
          owing.length === 1 ? "" : "s"
        }.`,
  );

  return lines.join("\n");
}

async function meetings(clientId: string): Promise<string> {
  const rows = await listBookings(clientId);
  if (rows.length === 0) return "There are no meetings on this account yet.";

  const now = Date.now();
  return rows
    .map((row) => {
      const when = row.startsAt.getTime() >= now ? "upcoming" : "past";
      const notes = row.notes ? ` — ${row.notes}` : "";
      return `${dateAndTime(row.startsAt)}: ${row.subject} (${row.status}, ${when})${notes}`;
    })
    .join("\n");
}

async function performance(clientId: string): Promise<string> {
  const sources = await gatherScores(clientId);

  const lines = sources.map((source) => {
    switch (source.state) {
      case "unconfigured":
        return `${source.name}: not set up on this portal, so there are no figures to read.`;
      case "disconnected":
        return `${source.name}: this client has not connected their account, so there are no figures to read.`;
      case "error":
        return `${source.name}: connected, but it would not answer — ${source.message}. No figures are available right now.`;
      case "ok":
        return `${source.name} (${source.account}), last 28 days: ${source.scores
          .map((score) => `${score.label} ${formatScore(score)}`)
          .join(", ")}`;
    }
  });

  // Said plainly, because a model shown only "not set up" lines has been
  // known to fill the gap with a plausible-looking number.
  lines.push(
    "If a source above has no figures, say so in those terms. Do not estimate, " +
      "approximate or carry over a number from anywhere else.",
  );

  const client = await getClient(clientId);
  if (client) lines.unshift(`These figures are for ${client.name}.`);

  return lines.join("\n");
}
