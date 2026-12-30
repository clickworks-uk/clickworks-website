import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginScreen } from "@/components/portal/LoginScreen";

export const metadata: Metadata = {
  title: "Client Portal - Clickworks",
  robots: { index: false, follow: false },
};

export default async function ClientLoginPage() {
  const session = await auth();
  if (session?.user) redirect("/portal");

  return <LoginScreen portal="client" />;
}
