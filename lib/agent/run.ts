import Anthropic from "@anthropic-ai/sdk";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { agentRuns, agentSteps } from "@/lib/db/schema";
import { getClient } from "@/lib/portal/queries";
import { runRead } from "@/lib/agent/read";
import { describe, runWrite, undo, type WriteTool } from "@/lib/agent/write";
import { INPUTS, KINDS, TOOLS, isToolName } from "@/lib/agent/tools";

/*
  The assistant's loop.

  The shape worth understanding: this does not run to completion. It runs
  until it wants to do something that reaches the Clickworks team, then it
  stops — mid-task, with the proposal written down — and does not resume
  until a person has said yes to that exact proposal. Approval is not a
  dialog box in front of a decision that has already been made; it is the
  only thing that lets the next model call happen at all.

  That is why the conversation is stored. A run spans several HTTP requests
  with a human decision between them, so the transcript cannot live in
  memory on one server.

  Everything the model is allowed to do is in tools.ts. It has no general
  internet access, no shell, no ability to read another client's data, and
  no tool that sends an email or takes a payment.
*/

/** Stops a model that keeps calling reads from costing real money forever. */
const MAX_MODEL_CALLS = 12;

const MODEL = "claude-opus-5-5";

export function assistantConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function systemPrompt(clientName: string, today: string): string {
  return [
    `You are the Clickworks assistant, working inside ${clientName}'s own client portal.`,
    `Today is ${today}. All times are Europe/London and all money is pounds sterling.`,
    "",
    "You work for the client, not for Clickworks. Your job is to save them the",
    "trouble of chasing things: read their account, work out what they actually",
    "need, and prepare it.",
    "",
    "How you work:",
    "- Read before you answer. Never state a figure you have not read from a tool.",
    "- If a tool says a connection is not set up or would not answer, say exactly",
    "  that. Never estimate a number, and never carry one over from elsewhere.",
    "- You may read freely. Anything that reaches the Clickworks team you may only",
    "  propose: the client approves it before it happens. Write proposals as the",
    "  client, in the first person.",
    "- Propose only what the request needs. Three things when one would do is worse",
    "  than one, because every one of them is something a person has to read.",
    "- British English throughout. No exclamation marks, no sales language.",
    "",
    "When you have finished, say briefly what you found and what is waiting for",
    "them. Do not list the steps back to them — they can see those.",
  ].join("\n");
}

type Transcript = Anthropic.MessageParam[];

export async function startRun(
  clientId: string,
  userId: string,
  goal: string,
): Promise<string> {
  const [run] = await db
    .insert(agentRuns)
    .values({
      clientId,
      askedById: userId,
      goal,
      status: "thinking",
      transcript: [{ role: "user", content: goal }] satisfies Transcript,
    })
    .returning({ id: agentRuns.id });

  await advance(run.id, clientId, userId);
  return run.id;
}

/**
 * Carry the run forward until it finishes or needs a decision.
 *
 * Safe to call again on a run that is already waiting or finished: it reads
 * the stored state and does nothing it has already done.
 */
export async function advance(
  runId: string,
  clientId: string,
  userId: string,
): Promise<void> {
  const client = new Anthropic();
  const company = await getClient(clientId);
  const today = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    dateStyle: "full",
  }).format(new Date());

  for (let call = 0; call < MAX_MODEL_CALLS; call++) {
    const run = await load(runId, clientId);
    if (!run || run.status === "done" || run.status === "failed") return;

    // Anything still proposed means it is not this loop's turn to act.
    const pending = await db
      .select({ id: agentSteps.id })
      .from(agentSteps)
      .where(and(eq(agentSteps.runId, runId), eq(agentSteps.state, "proposed")))
      .limit(1);
    if (pending.length > 0) {
      await db
        .update(agentRuns)
        .set({ status: "waiting", updatedAt: new Date() })
        .where(eq(agentRuns.id, runId));
      return;
    }

    const transcript = run.transcript as Transcript;

    let message: Anthropic.Beta.BetaMessage;
    try {
      message = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        // Thinking is always on for this model; medium is its default and
        // the right level for reading an account and drafting a message.
        output_config: { effort: "medium" },
        // A safety decline on a request this ordinary would be a false
        // positive, so let the API carry it rather than dead-end the client.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: systemPrompt(company?.name ?? "this client", today),
        tools: TOOLS,
        messages: transcript as Anthropic.Beta.BetaMessageParam[],
      });
    } catch (error) {
      await fail(
        runId,
        error instanceof Anthropic.APIError
          ? "The assistant could not be reached just now. Nothing was done — try again shortly."
          : "Something went wrong before anything was done.",
      );
      return;
    }

    if (message.stop_reason === "refusal") {
      await fail(
        runId,
        "The assistant declined this one. Nothing was done. Rephrasing it, or " +
          "asking your account manager directly, is the way forward.",
      );
      return;
    }

    const content = message.content as Anthropic.ContentBlockParam[];
    const calls = message.content.filter(
      (block): block is Anthropic.Beta.BetaToolUseBlock =>
        block.type === "tool_use",
    );

    const said = message.content
      .filter((block) => block.type === "text")
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("\n")
      .trim();

    // Nothing left to do: it has answered.
    if (calls.length === 0) {
      await db
        .update(agentRuns)
        .set({
          status: "done",
          summary: said || "Finished.",
          transcript: [...transcript, { role: "assistant", content }],
          updatedAt: new Date(),
        })
        .where(eq(agentRuns.id, runId));
      return;
    }

    /*
      Record the turn before acting on it. If the process dies between here
      and the results, the run resumes from a transcript that matches what
      the model actually said, rather than losing the turn.
    */
    const withTurn: Transcript = [...transcript, { role: "assistant", content }];
    await db
      .update(agentRuns)
      .set({ transcript: withTurn, summary: said || null, updatedAt: new Date() })
      .where(eq(agentRuns.id, runId));

    let ordinal = await nextOrdinal(runId);
    let proposed = 0;

    for (const toolCall of calls) {
      if (!isToolName(toolCall.name)) {
        // The model named a tool that does not exist. Record it as a failed
        // step so the run log is honest, and let the loop tell it so.
        await db.insert(agentSteps).values({
          runId,
          ordinal: ordinal++,
          tool: toolCall.name,
          toolUseId: toolCall.id,
          kind: "read",
          title: `Tried to use ${toolCall.name}, which does not exist`,
          input: toolCall.input as object,
          state: "failed",
          result: `There is no tool called ${toolCall.name}.`,
        });
        continue;
      }

      const kind = KINDS[toolCall.name];

      if (kind === "read") {
        let result: string;
        let state: "done" | "failed" = "done";
        try {
          INPUTS[toolCall.name].parse(toolCall.input);
          result = await runRead(
            toolCall.name as
              | "get_services"
              | "get_invoices"
              | "get_meetings"
              | "get_performance",
            clientId,
          );
        } catch {
          state = "failed";
          result = "That could not be read just now.";
        }

        await db.insert(agentSteps).values({
          runId,
          ordinal: ordinal++,
          tool: toolCall.name,
          toolUseId: toolCall.id,
          kind: "read",
          title: READ_TITLES[toolCall.name as keyof typeof READ_TITLES],
          input: toolCall.input as object,
          state,
          result,
        });
        continue;
      }

      // A write. Propose it; do not do it.
      const tool = toolCall.name as WriteTool;
      let title: string;
      let detail: string;
      try {
        ({ title, detail } = describe(tool, toolCall.input));
      } catch {
        await db.insert(agentSteps).values({
          runId,
          ordinal: ordinal++,
          tool,
          toolUseId: toolCall.id,
          kind: "write",
          title: `Proposed something I could not read back`,
          input: toolCall.input as object,
          state: "failed",
          result: "The details did not make sense, so it was not offered.",
        });
        continue;
      }

      await db.insert(agentSteps).values({
        runId,
        ordinal: ordinal++,
        tool,
        toolUseId: toolCall.id,
        kind: "write",
        title,
        detail,
        input: toolCall.input as object,
        state: "proposed",
      });
      proposed++;
    }

    if (proposed > 0) {
      await db
        .update(agentRuns)
        .set({ status: "waiting", updatedAt: new Date() })
        .where(eq(agentRuns.id, runId));
      return;
    }

    // Only reads this turn: hand the results back and keep going.
    await appendResults(runId, clientId, calls);
  }

  await fail(
    runId,
    "The assistant went round too many times without settling on an answer. " +
      "Nothing was sent.",
  );
}

const READ_TITLES = {
  get_services: "Read your services",
  get_invoices: "Read your invoices",
  get_meetings: "Read your meetings",
  get_performance: "Read your performance figures",
} as const;

/**
 * Approve or reject one proposed step.
 *
 * Returns once the step has been carried out or refused. If that was the
 * last thing the run was waiting on, it carries straight on.
 */
export async function decide(
  stepId: string,
  clientId: string,
  userId: string,
  approve: boolean,
): Promise<void> {
  const [step] = await db
    .select({
      id: agentSteps.id,
      runId: agentSteps.runId,
      tool: agentSteps.tool,
      input: agentSteps.input,
      state: agentSteps.state,
    })
    .from(agentSteps)
    .innerJoin(agentRuns, eq(agentRuns.id, agentSteps.runId))
    .where(and(eq(agentSteps.id, stepId), eq(agentRuns.clientId, clientId)))
    .limit(1);

  // Not theirs, or already decided. Either way, nothing happens.
  if (!step || step.state !== "proposed") return;

  if (!approve) {
    await db
      .update(agentSteps)
      .set({
        state: "rejected",
        result: "You said no, so nothing was sent.",
        decidedById: userId,
        decidedAt: new Date(),
      })
      .where(eq(agentSteps.id, stepId));
  } else {
    try {
      const outcome = await runWrite(
        step.tool as WriteTool,
        step.input,
        clientId,
        userId,
      );
      await db
        .update(agentSteps)
        .set({
          state: "done",
          result: outcome.result,
          undoRef: outcome.undoRef,
          decidedById: userId,
          decidedAt: new Date(),
        })
        .where(eq(agentSteps.id, stepId));
    } catch (error) {
      await db
        .update(agentSteps)
        .set({
          state: "failed",
          result:
            error instanceof Error
              ? error.message
              : "It could not be done, so nothing was sent.",
          decidedById: userId,
          decidedAt: new Date(),
        })
        .where(eq(agentSteps.id, stepId));
    }
  }

  await resume(step.runId, clientId, userId);
}

/** Take back a step that was carried out. */
export async function undoStep(
  stepId: string,
  clientId: string,
  userId: string,
): Promise<void> {
  const [step] = await db
    .select({
      id: agentSteps.id,
      undoRef: agentSteps.undoRef,
      state: agentSteps.state,
    })
    .from(agentSteps)
    .innerJoin(agentRuns, eq(agentRuns.id, agentSteps.runId))
    .where(and(eq(agentSteps.id, stepId), eq(agentRuns.clientId, clientId)))
    .limit(1);

  if (!step || step.state !== "done" || !step.undoRef) return;

  const result = await undo(step.undoRef, clientId);
  await db
    .update(agentSteps)
    .set({
      state: "undone",
      result,
      undoRef: null,
      decidedById: userId,
      decidedAt: new Date(),
    })
    .where(eq(agentSteps.id, stepId));
}

/*
  Once every proposal in the waiting turn has been decided, tell the model
  what happened and let it carry on.
*/
async function resume(
  runId: string,
  clientId: string,
  userId: string,
): Promise<void> {
  const run = await load(runId, clientId);
  if (!run) return;

  const transcript = run.transcript as Transcript;
  const last = transcript.at(-1);
  if (!last || last.role !== "assistant" || typeof last.content === "string") {
    return;
  }

  const ids = last.content
    .filter((block) => block.type === "tool_use")
    .map((block) => (block.type === "tool_use" ? block.id : ""));
  if (ids.length === 0) return;

  const steps = await db
    .select({
      toolUseId: agentSteps.toolUseId,
      state: agentSteps.state,
      result: agentSteps.result,
    })
    .from(agentSteps)
    .where(
      and(eq(agentSteps.runId, runId), inArray(agentSteps.toolUseId, ids)),
    );

  // Still something to decide: it is not this loop's turn yet.
  if (steps.some((step) => step.state === "proposed")) return;

  const byId = new Map(steps.map((step) => [step.toolUseId, step]));
  const results: Anthropic.ToolResultBlockParam[] = ids.map((id) => {
    const step = byId.get(id);
    const failed = step?.state === "failed" || step?.state === "rejected";
    return {
      type: "tool_result",
      tool_use_id: id,
      content: step?.result ?? "No result was recorded.",
      // A rejection is an error from the model's point of view: the thing it
      // asked for did not happen, and it must not carry on as if it had.
      ...(failed ? { is_error: true as const } : {}),
    };
  });

  await db
    .update(agentRuns)
    .set({
      status: "thinking",
      transcript: [...transcript, { role: "user", content: results }],
      updatedAt: new Date(),
    })
    .where(eq(agentRuns.id, runId));

  await advance(runId, clientId, userId);
}

/** Hand back the results of a turn that was all reads. */
async function appendResults(
  runId: string,
  clientId: string,
  calls: Anthropic.Beta.BetaToolUseBlock[],
): Promise<void> {
  const ids = calls.map((call) => call.id);
  const steps = await db
    .select({
      toolUseId: agentSteps.toolUseId,
      state: agentSteps.state,
      result: agentSteps.result,
    })
    .from(agentSteps)
    .where(and(eq(agentSteps.runId, runId), inArray(agentSteps.toolUseId, ids)));

  const byId = new Map(steps.map((step) => [step.toolUseId, step]));
  const results: Anthropic.ToolResultBlockParam[] = ids.map((id) => {
    const step = byId.get(id);
    return {
      type: "tool_result",
      tool_use_id: id,
      content: step?.result ?? "No result was recorded.",
      ...(step?.state === "failed" ? { is_error: true as const } : {}),
    };
  });

  const run = await load(runId, clientId);
  if (!run) return;

  await db
    .update(agentRuns)
    .set({
      transcript: [...(run.transcript as Transcript), { role: "user", content: results }],
      updatedAt: new Date(),
    })
    .where(eq(agentRuns.id, runId));
}

async function load(runId: string, clientId: string) {
  const [run] = await db
    .select()
    .from(agentRuns)
    .where(and(eq(agentRuns.id, runId), eq(agentRuns.clientId, clientId)))
    .limit(1);
  return run ?? null;
}

async function nextOrdinal(runId: string): Promise<number> {
  const [last] = await db
    .select({ ordinal: agentSteps.ordinal })
    .from(agentSteps)
    .where(eq(agentSteps.runId, runId))
    .orderBy(desc(agentSteps.ordinal))
    .limit(1);
  return (last?.ordinal ?? -1) + 1;
}

async function fail(runId: string, reason: string): Promise<void> {
  await db
    .update(agentRuns)
    .set({ status: "failed", error: reason, updatedAt: new Date() })
    .where(eq(agentRuns.id, runId));
}

/** A run with its steps, for the page. */
export async function getRun(runId: string, clientId: string) {
  const run = await load(runId, clientId);
  if (!run) return null;

  const steps = await db
    .select()
    .from(agentSteps)
    .where(eq(agentSteps.runId, runId))
    .orderBy(asc(agentSteps.ordinal));

  return { run, steps };
}

/** This client's recent runs, newest first. */
export async function listRuns(clientId: string, limit = 10) {
  return db
    .select({
      id: agentRuns.id,
      goal: agentRuns.goal,
      status: agentRuns.status,
      summary: agentRuns.summary,
      createdAt: agentRuns.createdAt,
    })
    .from(agentRuns)
    .where(eq(agentRuns.clientId, clientId))
    .orderBy(desc(agentRuns.createdAt))
    .limit(limit);
}
