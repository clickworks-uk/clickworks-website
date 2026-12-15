import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in - Clickworks",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/portal");

  return (
    <div className="mx-auto max-w-md py-6">
      <h1 className="text-[28px] font-semibold tracking-tight text-ink">
        Sign in
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
        For Clickworks staff and clients. Accounts are created by us — there is
        no sign-up.
      </p>

      <LoginForm />
    </div>
  );
}
