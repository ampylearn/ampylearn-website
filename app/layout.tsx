import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, Tinos } from "next/font/google";

import { LazyBookingRoot } from "@/components/booking/LazyBookingRoot";
import { WhatsAppButton } from "@/components/contact/WhatsAppButton";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { NavProgress } from "@/components/layout/NavProgress";
import { MobileCTA } from "@/components/layout/MobileCTA";
import { loaderScript } from "@/components/layout/preloader/loaderScript";
import { PreloaderShell } from "@/components/layout/preloader/PreloaderShell";
import { RouteChange } from "@/components/layout/RouteChange";
import { TopLine } from "@/components/layout/TopLine";
import { SmoothScroll } from "@/components/motion/SmoothScroll";

import { site } from "@/content/site";
import { whatsappUrl } from "@/lib/contact";
import { baseOpenGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/siteUrl";

import "./globals.css";

// Both are variable fonts: every weight in the file's range is available.
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  style: "normal",
  display: "swap",
  variable: "--font-display",
});

// Separate so that it is not preloaded: it is 150 KB, fetched only when used.
const frauncesItalic = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-display-italic",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

// Stands in for Times New Roman, with the same letter widths, on devices without
// it (Android). Not preloaded: the others never download it.
const tinos = Tinos({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
  variable: "--font-tinos",
});

export const metadata: Metadata = {
  title: { default: site.brand, template: `%s | ${site.brand}` },
  description: site.description,
  openGraph: { ...baseOpenGraph, title: site.brand },
  twitter: { card: "summary_large_image" },
  // ⚠ Needs the domain: NEXT_PUBLIC_SITE_URL (checked by next.config.ts).
  // Canonical links: each indexable page sets its own (lib/seo.ts).
  ...(siteUrl && { metadataBase: siteUrl }),
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning // loaderScript adds data-loader
      className={`${fraunces.variable} ${frauncesItalic.variable} ${plusJakartaSans.variable} ${tinos.variable} antialiased`}
    >
      <head>
        {/* Must run before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
        <noscript>
          <style>
            {
              "#ampy-preloader{display:none}[style*='opacity:0']{opacity:1!important;transform:none!important}"
            }
          </style>
        </noscript>
      </head>
      <body className="relative flex min-h-svh flex-col bg-white">
        <SmoothScroll>
          <TopLine />
          <Header />
          <main
            id="main"
            tabIndex={-1}
            className="min-w-0 flex-1 pb-(--cta-bar-h) laptop:pb-0"
          >
            {children}
          </main>
          <Footer />
          <RouteChange />
          <NavProgress />
          <MobileCTA />
          {site.contact.whatsapp && (
            <WhatsAppButton href={whatsappUrl(site.contact.whatsapp)} />
          )}
          <LazyBookingRoot />
        </SmoothScroll>
        <PreloaderShell />
      </body>
    </html>
  );
}
