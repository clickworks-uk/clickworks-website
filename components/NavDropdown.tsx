"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  onNavigate: () => void;
};

/**
 * The desktop nav dropdown, in the manner of apple.co.uk: a full-width
 * panel that grows downward out of the bar rather than a small menu hanging
 * off one link.
 *
 * The movement is a grid-template-rows 0fr -> 1fr transition on a wrapper,
 * so the panel animates to its own content height. A max-height transition
 * would have to guess a height large enough for the longest menu, and every
 * shorter menu then opens at a different apparent speed.
 *
 * The rows inside fade and rise a little behind the panel edge, each one
 * fractionally after the one above, which is what gives Apple's menus their
 * unfurling feel rather than a plain reveal.
 */
export function NavDropdown({
  items,
  open,
  allHref,
  allLabel,
  onNavigate,
}: Props) {
  return (
    <div
      className={clsx(
        // Spans the window, not the trigger: pinned to the viewport's left
        // edge by way of the bar, which is itself full-bleed.
        "absolute inset-x-0 top-full",
        "grid transition-[grid-template-rows,opacity,visibility] duration-[400ms] ease-(--ease-out-soft)",
        "motion-reduce:transition-none",
        open
          ? "visible grid-rows-[1fr] opacity-100"
          : "invisible grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        <div className="border-t border-white/10 bg-[#0a0a0a]/98 backdrop-blur-2xl">
          <Container className="py-8">
            <ul className="mx-auto flex max-w-3xl flex-col">
              {items.map((item, index) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    tabIndex={open ? undefined : -1}
                    onClick={onNavigate}
                    style={{
                      // Staggered only on the way in. On the way out they
                      // leave together, so the panel does not look like it
                      // is unravelling as it closes.
                      transitionDelay: open ? `${120 + index * 28}ms` : "0ms",
                    }}
                    className={clsx(
                      "group flex items-center justify-between gap-6 border-b border-white/5 py-3",
                      "transition-[opacity,translate,color] duration-300 ease-(--ease-out-soft)",
                      "motion-reduce:transition-none",
                      open
                        ? "translate-y-0 opacity-100"
                        : "-translate-y-2 opacity-0",
                    )}
                  >
                    <span className="min-w-0 text-lg font-medium text-white/80 transition-colors group-hover:text-white group-focus-visible:text-white">
                      {item.label}
                    </span>

                    {/*
                      Title only. The descriptions that sat here are gone:
                      Apple's menus are a plain list of names, and a column
                      of explanatory text beside them is the thing that made
                      this not look like one.
                    */}
                    <ArrowRight
                      aria-hidden="true"
                      className={clsx(
                        "size-4 shrink-0 text-white",
                        "-translate-x-1 opacity-0",
                        "transition-[opacity,translate] duration-200 ease-(--ease-out-soft)",
                        "motion-reduce:transition-none",
                        "group-hover:translate-x-0 group-hover:opacity-100",
                        "group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                      )}
                    />
                  </Link>
                </li>
              ))}

              <li>
                <Link
                  href={allHref}
                  tabIndex={open ? undefined : -1}
                  onClick={onNavigate}
                  style={{
                    transitionDelay: open
                      ? `${120 + items.length * 28}ms`
                      : "0ms",
                  }}
                  className={clsx(
                    "group mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/70",
                    "transition-[opacity,translate,color] duration-300 ease-(--ease-out-soft)",
                    "motion-reduce:transition-none hover:text-white focus-visible:text-white",
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-2 opacity-0",
                  )}
                >
                  {allLabel}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-[translate] duration-200 ease-(--ease-out-soft) group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            </ul>
          </Container>
        </div>
      </div>
    </div>
  );
}
