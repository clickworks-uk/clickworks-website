import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Wordmark } from "@/components/Wordmark";
import { COMPANY } from "@/lib/company";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in - Clickworks",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/portal");

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col items-center justify-center">
      <div className="w-full max-w-[420px]">
        <div className="text-center">
          <Link
            href="/"
            aria-label="Clickworks home"
            className="inline-block rounded-lg text-[34px] leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <Wordmark alt="" priority sizes="220px" />
          </Link>
          <h1 className="mt-7 text-[26px] font-semibold tracking-tight text-ink">
            Sign in
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
            For Clickworks staff and clients. Accounts are created by us, so
            there is no sign-up.
          </p>
        </div>

        <div className="mt-7 rounded-2xl border border-line bg-paper p-6 shadow-soft sm:p-7">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-[12px] leading-relaxed text-ink-muted">
          Trouble signing in? Email{" "}
          <a
            href={`mailto:${COMPANY.contactEmail}`}
            className="text-ink underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {COMPANY.contactEmail}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
