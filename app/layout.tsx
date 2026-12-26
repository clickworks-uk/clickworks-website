import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { SITE_URL } from "@/lib/company";

/**
 * Inter, self-hosted as a single variable file (SIL OFL — see
 * fonts/Inter-LICENSE.txt). It carries both a weight axis and an optical-size
 * axis, and globals.css pins `opsz` to 32, which is the Display cut. One
 * 345KB file therefore covers every weight the page uses and is smaller than
 * shipping the static Display weights separately.
 */
/**
 * Retroica (Runsell Studio, Edi Gunawan) — the display face.
 *
 * Headings only, everywhere. The file holds 67 glyphs: A-Z, a-z, 0-9,
 * comma, full stop and space. Anything else — a £, an @, a colon, a
 * hyphen, an ampersand — comes from Inter instead, which is fine in a
 * heading and wrong in a sentence.
 */
const retroica = localFont({
  src: "./fonts/Retroica.woff2",
  variable: "--font-retroica",
  weight: "400",
  style: "normal",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const interDisplay = localFont({
  src: "./fonts/InterVariable.woff2",
  variable: "--font-inter-display",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  /*
    The home page's title, and the fallback for any page that sets none.
    The inner pages keep a plain hyphen — "Page - Clickworks" — so they and
    the holding page still read as one brand in a results list.
  */
  title: "Clickworks - AI automation, Software Development & Marketing",
  description:
    "Clickworks automates the admin that eats your week, with AI receptionists, booking systems, lead generation, invoice handling, CRM and websites.",
  // Each page names itself as the one true address, so ?service= links and
  // the vercel.app copy of the site do not compete with it in search.
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "Clickworks",
    locale: "en_GB",
    url: "./",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${interDisplay.variable} ${retroica.variable}`}>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>

        {children}

        <AccessibilityToolbar />
      </body>
    </html>
  );
}
