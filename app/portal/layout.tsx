import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { signOutAction } from "./actions";

export const metadata: Metadata = {
  title: "Portal - Clickworks",
  // Signed-in pages have no business in a search index.
  robots: { index: false, follow: false },
};

export default async function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  const role = session?.user.role;

  return (
    <div className="flex min-h-screen flex-col bg-paper-soft">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5">
          <Link
            href="/portal"
            className="text-[15px] font-semibold tracking-tight text-ink"
          >
            Clickworks
          </Link>
          <span className="text-[13px] text-ink-muted">
            {role === "employee" ? "Team" : role === "client" ? "Client" : ""}
          </span>

          {session?.user ? (
            <div className="ml-auto flex items-center gap-5">
              <Link
                href="/portal/account"
                className="hidden text-[13px] text-ink-muted transition-colors hover:text-ink sm:inline"
              >
                {session.user.email}
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-full border border-line px-4 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Sign out
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        {children}
      </main>

      <footer className="border-t border-line px-5 py-6 text-center text-[12px] text-ink-muted">
        Clickworks portal · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
