"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireClient } from "@/lib/auth/guards";
import {
  assistantConfigured,
  decide,
  startRun,
  undoStep,
} from "@/lib/agent/run";
import type { AskResult } from "@/app/portal/client/assistant/state";

/*
  Everything the assistant page can set in motion.

  requireClient() is the first line of each one, and it returns the single
  client id this signed-in person may touch. Every id that arrives from the
  browser is then checked against it inside lib/agent/run.ts — a step id from
  a tampered form finds nothing rather than approving somebody else's work.
*/

const goal = z
  .string()
  .trim()
  .min(8, "Say a little more about what you need.")
  .max(2000, "That is longer than the assistant can take in one go.");

export async function ask(
  _previous: AskResult,
  formData: FormData,
): Promise<AskResult> {
  const { session, clientId } = await requireClient();

  if (!assistantConfigured()) {
    return { error: "The assistant is not switched on for this portal yet." };
  }

  const parsed = goal.safeParse(formData.get("goal"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Say what you need." };
  }

  const runId = await startRun(clientId, session.user.id, parsed.data);
  revalidatePath("/portal/client/assistant");
  return { runId };
}

export async function approve(formData: FormData): Promise<void> {
  const { session, clientId } = await requireClient();

  const stepId = z.uuid().safeParse(formData.get("stepId"));
  if (!stepId.success) return;

  await decide(stepId.data, clientId, session.user.id, true);
  revalidatePath("/portal/client/assistant");
  // What it just did lands on these pages too.
  revalidatePath("/portal/client");
  revalidatePath("/portal/client/meetings");
}

export async function reject(formData: FormData): Promise<void> {
  const { session, clientId } = await requireClient();

  const stepId = z.uuid().safeParse(formData.get("stepId"));
  if (!stepId.success) return;

  await decide(stepId.data, clientId, session.user.id, false);
  revalidatePath("/portal/client/assistant");
}

export async function takeBack(formData: FormData): Promise<void> {
  const { session, clientId } = await requireClient();

  const stepId = z.uuid().safeParse(formData.get("stepId"));
  if (!stepId.success) return;

  await undoStep(stepId.data, clientId, session.user.id);
  revalidatePath("/portal/client/assistant");
  revalidatePath("/portal/client");
  revalidatePath("/portal/client/meetings");
}
