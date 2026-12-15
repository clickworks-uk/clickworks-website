import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/auth";

export type { Session };

/*
  Where access is actually decided.

  Every portal page calls one of these before it reads anything. The
  middleware does a cheaper version of the same check, but middleware can be
  bypassed by a route it does not match, so the page itself is the thing that
  must be right. Hiding a link is not access control.
*/

export async function requireUser(): Promise<Session> {
  const session = await auth();
  if (!session?.user) redirect("/portal/login");
  return session;
}

export async function requireEmployee(): Promise<Session> {
  const session = await requireUser();
  if (session.user.role !== "employee") redirect("/portal");
  return session;
}

/**
 * A client user, together with the one client id they are allowed to read.
 * A client row with no clientId can see nothing, by design.
 */
export async function requireClient(): Promise<{
  session: Session;
  clientId: string;
}> {
  const session = await requireUser();
  if (session.user.role !== "client") redirect("/portal");
  const clientId = session.user.clientId;
  if (!clientId) redirect("/portal/no-client");
  return { session, clientId };
}
