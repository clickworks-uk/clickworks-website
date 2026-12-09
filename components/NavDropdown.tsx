"use client";

import Link from "next/link";
import { Container } from "@/components/Container";
import { clsx } from "@/lib/clsx";
import type { NavMenuItem } from "@/lib/nav";

type Props = {
  items: NavMenuItem[];
  /** Whether the parent nav item is currently showing its menu. */
  open: boolean;
  /** Where the foot of the panel links to, and what it says. */
  allHref: string;
  allLabel: string;
  /** The small heading over the main column. */
  heading: string;
  onNavigate: () => void;
};

/**
 * The desktop nav dropdown, after apple.co.uk: a full-width panel that
 * grows downward out of the bar, its contents left-aligned in the page
 * container rather than spread across the window.
 *
 * The shape is Apple's — a small grey column heading, then the names set
 * large and bold, with a narrower column of secondary links beside them.
 *
 * The movement is a grid-template-rows 0fr -> 1fr transition, so the panel
 * animates to its own content height. A max-height transition would have
 * to guess a height large enough for the longest menu, and every shorter
 * menu would then open at a different apparent speed.
 */
export function NavDropdown({
  items,
  open,
  allHref,
  allLabel,
  heading,
  onNavigate,
}: Props) {
  const quickLinks = [
    { label: allLabel, href: allHref },
    { label: "Start an enquiry", href: "/enquiry" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <div
      className={clsx(
        "absolute inset-x-0 top-full",
        "grid transition-[grid-template-rows,opacity,visibility] duration-[400ms] ease-(--ease-out-soft)",
        "motion-reduce:transition-none",
        open
          ? "visible grid-rows-[1fr] opacity-100"
          : "invisible grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        <div className="bg-[#0a0a0a]/98 backdrop-blur-2xl">
          <Container className="pb-16 pt-10">
            <div className="flex flex-col gap-12 lg:flex-row lg:gap-24">
              <div>
                <h2
                  style={{ transitionDelay: open ? "80ms" : "0ms" }}
                  className={clsx(
                    "text-xs font-normal text-white/45",
                    "transition-[opacity,translate] duration-300 ease-(--ease-out-soft)",
                    "motion-reduce:transition-none",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-2 opacity-0",
                  )}
                >
                  {heading}
                </h2>

                <ul className="mt-5 flex flex-col gap-1">
                  {items.map((item, index) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        tabIndex={open ? undefined : -1}
                        onClick={onNavigate}
                        style={{
                          // Staggered on the way in only. On the way out
                          // they leave together, so the panel does not look
                          // like it is unravelling as it closes.
                          transitionDelay: open
                            ? `${120 + index * 24}ms`
                            : "0ms",
                        }}
                        className={clsx(
                          "block text-2xl font-semibold tracking-tight text-white sm:text-[1.75rem]",
                          "transition-[opacity,translate,color] duration-300 ease-(--ease-out-soft)",
                          "motion-reduce:transition-none hover:text-white/70",
                          open
                            ? "translate-y-0 opacity-100"
                            : "-translate-y-2 opacity-0",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2
                  style={{ transitionDelay: open ? "80ms" : "0ms" }}
                  className={clsx(
                    "text-xs font-normal text-white/45",
                    "transition-[opacity,translate] duration-300 ease-(--ease-out-soft)",
                    "motion-reduce:transition-none",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-2 opacity-0",
                  )}
                >
                  Quick Links
                </h2>

                <ul className="mt-5 flex flex-col gap-2.5">
                  {quickLinks.map((link, index) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        tabIndex={open ? undefined : -1}
                        onClick={onNavigate}
                        style={{
                          transitionDelay: open
                            ? `${120 + index * 24}ms`
                            : "0ms",
                        }}
                        className={clsx(
                          "block text-sm font-semibold text-white",
                          "transition-[opacity,translate,color] duration-300 ease-(--ease-out-soft)",
                          "motion-reduce:transition-none hover:text-white/70",
                          open
                            ? "translate-y-0 opacity-100"
                            : "-translate-y-2 opacity-0",
                        )}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </div>
  );
}
