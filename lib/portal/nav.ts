/*
  The portal's navigation.

  Icons are named here, not imported here. This file is read by a server
  component (the layout) and handed to a client one (the rail), and a React
  component is a function — functions cannot cross that boundary. The rail
  turns each name into the icon itself on its own side.
*/
export type IconName =
  | "dashboard"
  | "clients"
  | "tasks"
  | "invoices"
  | "meetings"
  | "performance"
  | "assistant"
  | "settings";

export type NavItem = {
  label: string;
  href: string;
  icon: IconName;
  /** Match child routes too, e.g. a client's own page under Clients. */
  prefix?: boolean;
};

export type NavGroup = { heading?: string; items: NavItem[] };

export const EMPLOYEE_NAV: NavGroup[] = [
  {
    items: [{ label: "Dashboard", href: "/portal/employee", icon: "dashboard" }],
  },
  {
    heading: "Work",
    items: [
      { label: "Clients", href: "/portal/employee/clients", icon: "clients", prefix: true },
      { label: "Tasks", href: "/portal/employee/tasks", icon: "tasks" },
      { label: "Invoices", href: "/portal/employee/invoices", icon: "invoices" },
      { label: "Meetings", href: "/portal/employee/meetings", icon: "meetings" },
      { label: "Performance", href: "/portal/employee/performance", icon: "performance" },
    ],
  },
  {
    heading: "You",
    items: [{ label: "Account", href: "/portal/account", icon: "settings" }],
  },
];

export const CLIENT_NAV: NavGroup[] = [
  {
    items: [{ label: "Overview", href: "/portal/client", icon: "dashboard" }],
  },
  {
    heading: "Your account",
    items: [
      { label: "Assistant", href: "/portal/client/assistant", icon: "assistant" },
      { label: "Performance", href: "/portal/client/performance", icon: "performance" },
      { label: "Invoices", href: "/portal/client/invoices", icon: "invoices" },
      { label: "Meetings", href: "/portal/client/meetings", icon: "meetings" },
    ],
  },
  {
    heading: "You",
    items: [{ label: "Settings", href: "/portal/account", icon: "settings" }],
  },
];

/**
 * Which item is current. A prefix item also lights up for its children, so
 * Clients stays lit while you are inside one of them.
 */
export function isActive(pathname: string, item: NavItem): boolean {
  if (pathname === item.href) return true;
  return Boolean(item.prefix) && pathname.startsWith(`${item.href}/`);
}
