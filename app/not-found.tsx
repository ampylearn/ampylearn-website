import type { Metadata } from "next";
import Link from "next/link";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { HomeButton } from "@/components/status/HomeButton";
import { StatusPage } from "@/components/status/StatusPage";
import { navItems } from "@/content/navigation";
import { system } from "@/content/system";
import { baseOpenGraph } from "@/lib/seo";

const { code, heading, line, links } = system.notFound;

export const metadata: Metadata = {
  title: heading,
  // null: nothing from the layout applies to a page that does not exist.
  description: null,
  alternates: null,
  openGraph: { ...baseOpenGraph, title: heading },
  // noindex: Next adds it to every 404 by itself.
};

export default function NotFound() {
  return (
    <StatusPage
      code={code}
      heading={heading}
      line={line}
      actions={
        <>
          <HomeButton variant="brand" />
          <BookingTrigger
            variant="outline"
            className="max-tablet:block"
            buttonClassName="max-tablet:w-full"
          />
        </>
      }
    >
      <nav aria-label={links} className="mt-8 w-full">
        <ul
          role="list"
          className="flex flex-wrap justify-center gap-x-6 laptop:justify-start"
        >
          {navItems.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm font-semibold text-ampy-royal underline-offset-4 hover:underline active:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </StatusPage>
  );
}
