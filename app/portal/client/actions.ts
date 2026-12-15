"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { requireClient } from "@/lib/auth/guards";

/*
  Client-side writes. requireClient() returns the one client id this signed-in
  person may touch, and every statement below filters on that id rather than
  on anything the form sent — so a tampered form cannot book a meeting, or
  read anything, against somebody else's account.
*/

const booking = z.object({
  subject: z.string().trim().min(1).max(200),
  startsAt: z.coerce.date(),
  notes: z.string().trim().max(2000).optional(),
});

export type BookingResult = { ok?: string; error?: string };

export async function bookMeeting(
  _previous: BookingResult,
  formData: FormData,
): Promise<BookingResult> {
  const { session, clientId } = await requireClient();

  const parsed = booking.safeParse({
    subject: formData.get("subject"),
    startsAt: formData.get("startsAt"),
    notes: formData.get("notes") ?? undefined,
  });

  if (!parsed.success) {
    return { error: "Pick a date and time and say what the meeting is about." };
  }

  const startsAt = parsed.data.startsAt;
  if (Number.isNaN(startsAt.getTime()) || startsAt.getTime() < Date.now()) {
    return { error: "That time has already passed. Pick a later one." };
  }

  await db.insert(bookings).values({
    clientId,
    bookedById: session.user.id,
    subject: parsed.data.subject,
    notes: parsed.data.notes ?? null,
    startsAt,
    endsAt: new Date(startsAt.getTime() + 30 * 60 * 1000),
    status: "requested",
  });

  revalidatePath("/portal/client/meetings");
  revalidatePath("/portal/client");
  return {
    ok: "Requested. We will confirm by email once it is in the diary.",
  };
}

export async function cancelBooking(formData: FormData): Promise<void> {
  const { clientId } = await requireClient();

  const id = z.uuid().safeParse(formData.get("bookingId"));
  if (!id.success) return;

  await db
    .update(bookings)
    .set({ status: "cancelled" })
    .where(and(eq(bookings.id, id.data), eq(bookings.clientId, clientId)));

  revalidatePath("/portal/client/meetings");
  revalidatePath("/portal/client");
}
