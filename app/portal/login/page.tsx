import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Wordmark } from "@/components/Wordmark";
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
        {/*
          The page still has a heading, it is just not drawn: a screen
          reader announces the page by its h1, and landing on one that has
          none is landing nowhere. The logo is the heading to look at.
        */}
        <h1 className="sr-only">Sign in to the Clickworks portal</h1>

        <div className="text-center">
          <Link
            href="/"
            aria-label="Clickworks home"
            className="inline-block rounded-lg text-[34px] leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <Wordmark alt="" priority sizes="220px" />
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-paper p-6 shadow-soft sm:p-7">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
