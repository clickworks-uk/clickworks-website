import type { Metadata } from "next";
import { auth } from "@/auth";
import { Sidebar } from "@/components/portal/Sidebar";
import { EMPLOYEE_NAV, CLIENT_NAV } from "@/lib/portal/nav";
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

  /*
    Signed out — the login screen — gets no shell. A rail full of links to
    places you cannot go is just a list of locked doors.
  */
  if (!session?.user) {
    return (
      <div className="min-h-screen bg-paper-soft">
        <main id="main" className="mx-auto w-full max-w-6xl px-5 py-14">
          {children}
        </main>
      </div>
    );
  }

  const employee = session.user.role === "employee";

  return (
    <div className="flex min-h-screen bg-paper-soft lg:flex-row">
      <Sidebar
        groups={employee ? EMPLOYEE_NAV : CLIENT_NAV}
        workspace={employee ? "Team" : "Client"}
        email={session.user.email ?? ""}
        name={session.user.name ?? session.user.email ?? ""}
        signOut={signOutAction}
      />

      {/*
        min-w-0 matters: without it a wide table inside stretches this
        column and pushes the rail off the screen instead of scrolling.
      */}
      <main id="main" className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 lg:px-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
