"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { searchConsoleSites } from "@/lib/db/schema";
import { requireEmployee } from "@/lib/auth/guards";

const uuid = z.uuid();

export async function chooseProperty(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  const siteUrl = String(formData.get("siteUrl") ?? "").trim();
  const jar = await cookies();
  const token = jar.get("sc_pending")?.value;

  if (!clientId.success || !siteUrl || !token) return;

  await db
    .insert(searchConsoleSites)
    .values({
      clientId: clientId.data,
      siteUrl,
      refreshTokenEncrypted: token,
    })
    .onConflictDoUpdate({
      target: [searchConsoleSites.clientId, searchConsoleSites.siteUrl],
      set: { refreshTokenEncrypted: token, connectedAt: new Date() },
    });

  jar.delete("sc_pending");
  revalidatePath(`/portal/employee/clients/${clientId.data}`);
  redirect(`/portal/employee/clients/${clientId.data}`);
}

export async function disconnectSearchConsole(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  if (!clientId.success) return;

  await db
    .delete(searchConsoleSites)
    .where(eq(searchConsoleSites.clientId, clientId.data));

  revalidatePath(`/portal/employee/clients/${clientId.data}`);
  redirect(`/portal/employee/clients/${clientId.data}`);
}
