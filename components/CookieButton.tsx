"use client";

import { resetConsent } from "@/components/CookieConsent";

/**
 * The round cookie button above the accessibility one. It brings the banner
 * back, so an answer can be changed from any page.
 */
export function CookieButton() {
  const reopen = () => {
    resetConsent();
    // The banner appears on the next paint; move focus to it.
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>('[aria-label="Cookie Consent"] button')?.focus(),
    );
  };

  return (
    <button
      type="button"
      onClick={reopen}
      aria-label="Cookie settings"
      // Below Felix's greeting and the chat, which may pass over it.
      className="fixed bottom-[calc(4.75rem+var(--banner-h,0px))] left-4 z-[35] inline-flex size-12 items-center justify-center rounded-full border border-line bg-paper shadow-soft transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent print:hidden"
    >
      <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#dca367" stroke="#b9804a" />
        <g fill="#5b3822">
          <circle cx="8.4" cy="7.6" r="1.9" />
          <circle cx="15.2" cy="8.8" r="1.5" />
          <circle cx="7.4" cy="14" r="1.4" />
          <circle cx="13" cy="13.2" r="1.8" />
          <circle cx="16.6" cy="15.4" r="1.3" />
          <circle cx="11" cy="18.2" r="1.3" />
        </g>
      </svg>
    </button>
  );
}
