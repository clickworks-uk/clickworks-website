"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { metaAccounts } from "@/lib/db/schema";
import { requireEmployee } from "@/lib/auth/guards";
import { encryptToken, listPages } from "@/lib/portal/meta";
import { decrypt } from "@/lib/crypto";

const uuid = z.uuid();

/*
  Connecting stores the Page's own token, not the person's. A Page token
  reads that Page and nothing else, so if it ever leaks it cannot be turned
  on the rest of their account.
*/
export async function choosePage(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  const pageId = String(formData.get("pageId") ?? "").trim();
  const jar = await cookies();
  const pending = jar.get("meta_pending")?.value;

  if (!clientId.success || !pageId || !pending) return;

  const pages = await listPages(decrypt(pending));
  const page = pages.find((candidate) => candidate.id === pageId);
  if (!page) return;

  await db.transaction(async (tx) => {
    await tx
      .insert(metaAccounts)
      .values({
        clientId: clientId.data,
        kind: "facebook_page",
        accountId: page.id,
        name: page.name,
        accessTokenEncrypted: encryptToken(page.accessToken),
      })
      .onConflictDoUpdate({
        target: [metaAccounts.clientId, metaAccounts.accountId],
        set: {
          name: page.name,
          accessTokenEncrypted: encryptToken(page.accessToken),
          connectedAt: new Date(),
        },
      });

    /*
      Instagram rides on the Page's token — the same grant, a different id.
      If the Page has no Instagram account attached there is simply nothing
      to store, and the Instagram row stays disconnected.
    */
    if (page.instagram) {
      await tx
        .insert(metaAccounts)
        .values({
          clientId: clientId.data,
          kind: "instagram",
          accountId: page.instagram.id,
          name: page.instagram.username || page.name,
          accessTokenEncrypted: encryptToken(page.accessToken),
        })
        .onConflictDoUpdate({
          target: [metaAccounts.clientId, metaAccounts.accountId],
          set: {
            name: page.instagram.username || page.name,
            accessTokenEncrypted: encryptToken(page.accessToken),
            connectedAt: new Date(),
          },
        });
    }
  });

  jar.delete("meta_pending");
  revalidatePath(`/portal/employee/clients/${clientId.data}`);
  revalidatePath("/portal/employee/performance");
  redirect(`/portal/employee/clients/${clientId.data}/meta`);
}

export async function disconnectMeta(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  if (!clientId.success) return;

  await db.delete(metaAccounts).where(eq(metaAccounts.clientId, clientId.data));

  revalidatePath(`/portal/employee/clients/${clientId.data}`);
  revalidatePath("/portal/employee/performance");
  redirect(`/portal/employee/clients/${clientId.data}/meta`);
}

/** Removes one account without touching the other half of the pair. */
export async function disconnectMetaAccount(formData: FormData): Promise<void> {
  await requireEmployee();

  const clientId = uuid.safeParse(formData.get("clientId"));
  const accountId = uuid.safeParse(formData.get("accountId"));
  if (!clientId.success || !accountId.success) return;

  await db
    .delete(metaAccounts)
    .where(
      and(
        eq(metaAccounts.id, accountId.data),
        eq(metaAccounts.clientId, clientId.data),
      ),
    );

  revalidatePath(`/portal/employee/clients/${clientId.data}`);
  revalidatePath("/portal/employee/performance");
}
