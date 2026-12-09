export type NavLink = {
  label: string;
  href: string;
};

/*
  The nav links. Services used to open a dropdown built from
  SERVICE_SLIDES; it is a plain link now, and the services page carries
  the list instead.
*/
export const NAV_LINKS: NavLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Community", href: "/community" },
];
