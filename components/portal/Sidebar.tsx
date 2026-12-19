"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PanelLeftClose,
  PanelLeft,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Building2,
  CheckSquare,
  Receipt,
  CalendarDays,
  LineChart,
  Sparkles,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { clsx } from "@/lib/clsx";
import { Wordmark, Mark } from "@/components/Wordmark";
import { isActive, type IconName, type NavGroup } from "@/lib/portal/nav";

/*
  Names to icons, on this side of the boundary. The layout is a server
  component and cannot hand over a component function, so it hands over the
  name and this is where it becomes an icon.
*/
const ICONS: Record<IconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  clients: Building2,
  tasks: CheckSquare,
  invoices: Receipt,
  meetings: CalendarDays,
  performance: LineChart,
  assistant: Sparkles,
  settings: Settings,
};

/*
  The portal's app shell: a rail down the left, the work in the middle.

  Two independent pieces of state, because they are two different problems.
  On a wide screen the rail is always there and `collapsed` only decides
  whether it shows labels or just icons — a preference, so it is remembered.
  On a narrow screen there is no room for a rail at all, so it becomes a
  drawer over the page and `open` decides whether it is showing. That one is
  deliberately not remembered: nobody wants to arrive at a page with a menu
  already covering it.
*/

const STORAGE_KEY = "clickworks-portal-rail";

export function Sidebar({
  groups,
  workspace,
  email,
  name,
  signOut,
}: {
  groups: NavGroup[];
  workspace: string;
  email: string;
  name: string;
  signOut: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

  // Read the saved preference after mount: the server has no localStorage,
  // and rendering a different width there would be a hydration mismatch.
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "collapsed");
    } catch {
      // Private window, or site data blocked. The default is fine.
    }
  }, []);

  // Any navigation closes the drawer, including a back button.
  useEffect(() => setOpen(false), [pathname]);

  // Escape closes it too, which is what a thing covering the page should do.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function toggleCollapsed() {
    setCollapsed((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "collapsed" : "open");
      } catch {
        // Not being able to remember it is not a reason to not do it.
      }
      return next;
    });
  }

  const initials = initialsOf(name || email);

  return (
    <>
      {/* The bar that only exists on small screens, to open the drawer. */}
      <div className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-paper px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="grid place-items-center rounded-lg p-2 text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:size-11"
        >
          <Menu className="size-5" />
        </button>
        <Link
          href="/portal"
          aria-label={`Clickworks ${workspace} portal`}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-11"
        >
          <span className="text-[24px] leading-none">
            <Wordmark alt="" />
          </span>
          <span className="rounded-full bg-paper-soft px-2.5 py-0.5 text-[12px] font-medium text-ink-muted">
            {workspace}
          </span>
        </Link>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
        />
      ) : null}

      <nav
        aria-label="Portal"
        className={clsx(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-line bg-paper transition-[translate,width] duration-200 ease-[var(--ease-out-soft)]",
          "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          collapsed ? "w-[68px]" : "w-[248px]",
        )}
      >
        {/* ---- the wordmark, and the workspace it belongs to ---- */}
        <div
          className={clsx(
            "flex h-14 shrink-0 items-center border-b border-line",
            collapsed ? "justify-center px-2" : "gap-2.5 px-4",
          )}
        >
          <Link
            href="/portal"
            aria-label={`Clickworks ${workspace} portal`}
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-11"
          >
            {collapsed ? (
              <Mark className="h-[22px]" />
            ) : (
              <>
                {/*
                  The wordmark sizes itself in `em`, so the height is set by
                  the font size of the box it sits in rather than by a class
                  that would fight the component's own.
                */}
                <span className="text-[26px] leading-none">
                  <Wordmark alt="" />
                </span>
                <span className="shrink-0 rounded-full bg-paper-soft px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                  {workspace}
                </span>
              </>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="ml-auto grid place-items-center rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-paper-soft lg:hidden pointer-coarse:size-11"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* ---- the nav itself ---- */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4">
          {groups.map((group, index) => (
            <div key={group.heading ?? index} className={index > 0 ? "mt-6" : undefined}>
              {group.heading && !collapsed ? (
                <h2 className="px-2.5 pb-1.5 font-retro text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  {group.heading}
                </h2>
              ) : null}
              {group.heading && collapsed ? (
                <div className="mx-2.5 mb-2 border-t border-line" />
              ) : null}

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const current = isActive(pathname, item);
                  const Icon = ICONS[item.icon];
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={current ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        className={clsx(
                          "flex items-center rounded-lg text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                          // A rail link is the main way around the portal on a phone.
                          "pointer-coarse:min-h-11",
                          collapsed ? "justify-center p-2.5" : "gap-2.5 px-2.5 py-2",
                          current
                            ? "bg-ink text-white"
                            : "text-ink-muted hover:bg-paper-soft hover:text-ink",
                        )}
                      >
                        <Icon className="size-[18px] shrink-0" />
                        {!collapsed ? (
                          <span className="truncate font-retro text-[15px]">
                            {item.label}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* ---- who is signed in, and the way out ---- */}
        <div className="shrink-0 border-t border-line p-2.5">
          <Link
            href="/portal/account"
            className={clsx(
              "flex items-center rounded-lg transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              "pointer-coarse:min-h-11",
              collapsed ? "justify-center p-2" : "gap-2.5 p-2",
            )}
            title={collapsed ? email : undefined}
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-paper-soft text-[11px] font-semibold text-ink">
              {initials}
            </span>
            {!collapsed ? (
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-[13px] font-medium text-ink">{name}</span>
                <span className="truncate text-[11px] text-ink-muted">{email}</span>
              </span>
            ) : null}
          </Link>

          <div className={clsx("mt-1 flex", collapsed ? "flex-col gap-1" : "gap-1")}>
            <form action={signOut} className={collapsed ? undefined : "flex-1"}>
              <button
                type="submit"
                title="Sign out"
                className={clsx(
                  "flex w-full items-center rounded-lg text-[13px] text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  "pointer-coarse:min-h-11",
                  collapsed ? "justify-center p-2" : "gap-2.5 px-2.5 py-2",
                )}
              >
                <LogOut className="size-[18px] shrink-0" />
                {!collapsed ? <span>Sign out</span> : null}
              </button>
            </form>

            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden rounded-lg p-2 text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:block"
            >
              {collapsed ? (
                <PanelLeft className="size-[18px]" />
              ) : (
                <PanelLeftClose className="size-[18px]" />
              )}
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}

function initialsOf(value: string): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return value.slice(0, 2).toUpperCase();
}
