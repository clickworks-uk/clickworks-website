"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { clients, invoices, products, tasks } from "@/lib/db/schema";
import { requireEmployee } from "@/lib/auth/guards";

/*
  Staff-only writes.

  Every one of these calls requireEmployee() first. A server action is a
  public HTTP endpoint with a hard-to-guess name — not a private function —
  so the check belongs inside the action, not on the page that renders the
  form.
*/

const uuid = z.uuid();

export async function createClient(formData: FormData): Promise<void> {
  await requireEmployee();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || `client-${Date.now()}`;

  const [row] = await db
    .insert(clients)
    .values({ name, slug })
    .onConflictDoNothing({ target: clients.slug })
    .returning({ id: clients.id });

  revalidatePath("/portal/employee/clients");
  if (row) redirect(`/portal/employee/clients/${row.id}`);
}

export async function addTask(formData: FormData): Promise<void> {
  const session = await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  const title = String(formData.get("title") ?? "").trim();
  const detail = String(formData.get("detail") ?? "").trim();
  const dueOn = String(formData.get("dueOn") ?? "").trim();
  if (!clientId.success || !title) return;

  await db.insert(tasks).values({
    clientId: clientId.data,
    title,
    detail: detail || null,
    dueOn: dueOn ? new Date(dueOn) : null,
    assigneeId: session.user.id,
  });

  revalidatePath(`/portal/employee/clients/${clientId.data}`);
}

const statuses = z.enum(["todo", "in_progress", "blocked", "done"]);

export async function setTaskStatus(formData: FormData): Promise<void> {
  await requireEmployee();

  const taskId = uuid.safeParse(formData.get("taskId"));
  const status = statuses.safeParse(formData.get("status"));
  if (!taskId.success || !status.success) return;

  const [row] = await db
    .update(tasks)
    .set({ status: status.data })
    .where(eq(tasks.id, taskId.data))
    .returning({ clientId: tasks.clientId });

  if (row) revalidatePath(`/portal/employee/clients/${row.clientId}`);
}

export async function addProduct(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  const name = String(formData.get("name") ?? "").trim();
  const monthly = String(formData.get("monthly") ?? "").trim();
  if (!clientId.success || !name) return;

  const pounds = Number(monthly);
  await db.insert(products).values({
    clientId: clientId.data,
    name,
    detail: String(formData.get("detail") ?? "").trim() || null,
    // Entered in pounds, stored in pence.
    monthlyPence: monthly && Number.isFinite(pounds) ? Math.round(pounds * 100) : null,
    startedOn: new Date(),
  });

  revalidatePath(`/portal/employee/clients/${clientId.data}`);
}

export async function createInvoice(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  const description = String(formData.get("description") ?? "").trim();
  const amount = Number(String(formData.get("amount") ?? "").trim());
  const dueOn = String(formData.get("dueOn") ?? "").trim();
  if (!clientId.success || !description || !Number.isFinite(amount) || amount <= 0) {
    return;
  }

  const year = new Date().getFullYear();
  const reference = `CW-${year}-${Date.now().toString().slice(-6)}`;

  await db.insert(invoices).values({
    clientId: clientId.data,
    reference,
    description,
    amountPence: Math.round(amount * 100),
    status: "sent",
    issuedOn: new Date(),
    dueOn: dueOn ? new Date(dueOn) : null,
  });

  revalidatePath(`/portal/employee/clients/${clientId.data}`);
}

export async function markInvoicePaid(formData: FormData): Promise<void> {
  await requireEmployee();

  const invoiceId = uuid.safeParse(formData.get("invoiceId"));
  if (!invoiceId.success) return;

  const [row] = await db
    .update(invoices)
    .set({ status: "paid", paidAt: new Date() })
    .where(eq(invoices.id, invoiceId.data))
    .returning({ clientId: invoices.clientId });

  if (row) revalidatePath(`/portal/employee/clients/${row.clientId}`);
}
