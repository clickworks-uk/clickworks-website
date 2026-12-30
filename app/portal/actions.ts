"use server";

import { auth, signOut } from "@/auth";

export async function signOutAction(): Promise<void> {
  const session = await auth();
  const door = session?.user?.role === "client" ? "/client" : "/portal/login";
  await signOut({ redirectTo: door });
}
