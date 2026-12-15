import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";

/** The front door: send each role to the only portal it can read. */
export default async function PortalIndex() {
  const session = await requireUser();
  redirect(session.user.role === "employee" ? "/portal/employee" : "/portal/client");
}
