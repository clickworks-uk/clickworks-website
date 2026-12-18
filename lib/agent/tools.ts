import { z } from "zod";
import type Anthropic from "@anthropic-ai/sdk";

/*
  What the assistant is allowed to do.

  Two kinds of tool, and the difference is the whole design. A read looks at
  this client's own data and changes nothing, so the assistant runs it
  itself — making someone approve a database read would teach them to click
  "approve" without reading, which is how approval gates stop working.

  A write reaches the Clickworks team. The assistant may only ever propose
  one. The loop in run.ts stops at the first write, writes down exactly what
  it would do, and does not continue until the client has said yes to that
  exact thing. There is no tool here that sends an email, charges a card or
  edits anything the client did not create.

  Every tool is scoped to one client in read.ts and write.ts. The client id
  is never a parameter: the model cannot ask for another company's data
  because it has no way to name one.
*/

export type ToolKind = "read" | "write";

/** The input schemas, used to validate what the model sends back. */
export const INPUTS = {
  get_services: z.object({}),
  get_invoices: z.object({}),
  get_meetings: z.object({}),
  get_performance: z.object({}),

  send_request: z.object({
    subject: z.string().min(1).max(120),
    body: z.string().min(1).max(4000),
  }),

  request_meeting: z.object({
    subject: z.string().min(1).max(120),
    /** ISO date, e.g. 2026-02-14. Europe/London throughout. */
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** 24-hour start time, e.g. 14:30. */
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    minutes: z.number().int().min(15).max(180),
    notes: z.string().max(2000),
  }),

  query_invoice: z.object({
    reference: z.string().min(1).max(60),
    question: z.string().min(1).max(2000),
  }),
} as const;

export type ToolName = keyof typeof INPUTS;

export const KINDS: Record<ToolName, ToolKind> = {
  get_services: "read",
  get_invoices: "read",
  get_meetings: "read",
  get_performance: "read",
  send_request: "write",
  request_meeting: "write",
  query_invoice: "write",
};

export function isToolName(name: string): name is ToolName {
  return Object.prototype.hasOwnProperty.call(KINDS, name);
}

/*
  The definitions sent to the model.

  `strict: true` with `additionalProperties: false` means a tool call either
  matches this shape or does not arrive, which is worth having when the
  thing on the other side of the call creates rows in a real database. The
  schemas are still validated again on arrival, because a schema the model
  satisfied is not the same as a value this application can use.
*/
export const TOOLS: Anthropic.Tool[] = [
  {
    name: "get_services",
    description:
      "List what Clickworks is currently doing for this client: each service, " +
      "whether it is active, paused or finished, and the monthly fee if there " +
      "is one. Use this before answering anything about what they are paying " +
      "for or what work is underway.",
    strict: true,
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    name: "get_invoices",
    description:
      "List this client's invoices with reference, description, amount, " +
      "status (draft, sent, paid or void) and due date. Amounts are in pounds " +
      "sterling. Use this before saying anything about money owed.",
    strict: true,
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    name: "get_meetings",
    description:
      "List this client's meetings with Clickworks, past and upcoming, with " +
      "subject, time and whether each is requested, confirmed or cancelled.",
    strict: true,
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    name: "get_performance",
    description:
      "Read this client's Google Search Console figures for the last 28 days: " +
      "clicks, impressions, average position, and their top pages and queries. " +
      "Returns a plain statement when the connection is not set up or has " +
      "stopped working — in that case say so rather than guessing at numbers.",
    strict: true,
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },

  {
    name: "send_request",
    description:
      "Propose a message to the client's Clickworks account manager. This does " +
      "NOT send anything: it shows the client exactly what would be sent and " +
      "waits for them to approve it. Once approved it becomes a task on the " +
      "Clickworks team's board. Write the body as the client, in the first " +
      "person, in British English.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        subject: { type: "string", description: "One line, no more than 120 characters." },
        body: {
          type: "string",
          description:
            "The message itself, written as the client. Say what is needed and why. No greeting or sign-off — the team knows who it is from.",
        },
      },
      required: ["subject", "body"],
      additionalProperties: false,
    },
  },
  {
    name: "request_meeting",
    description:
      "Propose a meeting with Clickworks. This does NOT book anything: it " +
      "shows the client the proposed time and waits for approval, after which " +
      "it is requested and Clickworks confirms it. Times are Europe/London. " +
      "Only propose a time on a weekday between 09:00 and 17:00, and never a " +
      "time in the past.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        subject: { type: "string", description: "What the meeting is about, in one line." },
        date: { type: "string", description: "The date as YYYY-MM-DD." },
        time: { type: "string", description: "Start time on a 24-hour clock, e.g. 14:30." },
        minutes: { type: "number", description: "How long, in minutes, between 15 and 180." },
        notes: {
          type: "string",
          description: "Anything Clickworks should read beforehand. Empty string if there is nothing.",
        },
      },
      required: ["subject", "date", "time", "minutes", "notes"],
      additionalProperties: false,
    },
  },
  {
    name: "query_invoice",
    description:
      "Propose raising a query about one invoice. This does NOT change the " +
      "invoice or pay it: it shows the client the question and waits for " +
      "approval, after which the Clickworks team picks it up. Call " +
      "get_invoices first so the reference is one that exists.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        reference: {
          type: "string",
          description: "The invoice reference exactly as get_invoices gave it, e.g. CW-2026-0007.",
        },
        question: { type: "string", description: "What the client wants to know about it." },
      },
      required: ["reference", "question"],
      additionalProperties: false,
    },
  },
];
