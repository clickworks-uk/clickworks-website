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

  /*
    The shell is a column on a phone and a row from lg.

    "flex" on its own is a row, and the rail's small-screen top bar is a
    real flex item — so in a row it sat beside the page rather than above
    it, taking its own width out of the viewport and pushing everything
    else off the right-hand edge. flex-col is what makes the bar a bar.
  */
  return (
    <div className="flex min-h-screen flex-col bg-paper-soft lg:flex-row">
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
