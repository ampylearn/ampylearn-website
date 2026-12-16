import { cacheLife } from "next/cache";
import Link from "next/link";
import { Fragment } from "react";

import { Logo } from "@/components/brand/Logo";
import { Swoosh } from "@/components/brand/motifs";
import { navItems } from "@/content/navigation";
import { site } from "@/content/site";
import type { NavItem } from "@/content/types";

export function Footer() {
  return (
    <footer
      data-site-footer
      className="relative isolate overflow-hidden bg-ampy-navy-950 text-white/80"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] bg-size-[24px_24px]"
      />
      <Swoosh className="absolute inset-x-0 top-0 -z-10 w-full -translate-y-1/4 opacity-20" />

      <div className="container-ampy pt-16 pb-8 tablet:pt-20 desktop:pt-28">
        <div className="grid justify-items-center gap-10 text-center tablet:grid-cols-2 tablet:justify-items-start tablet:gap-12 tablet:text-left laptop:grid-cols-[2fr_1fr_1fr] desktop:gap-20">
          <div>
            <Link href="/" className="inline-block rounded-2xl bg-white p-3">
              {/* White chip: the logo's navy is unreadable on this background. */}
              <Logo />
            </Link>
            <p className="mt-5 max-w-xs text-sm text-balance">
              {site.initiativeLine}
            </p>
            <Contact />
          </div>

          <nav aria-label="Quick links" className="max-tablet:w-full">
            <ul className="grid grid-cols-2 gap-x-6 tablet:grid-cols-1">
              {navItems.map((link) => (
                <li
                  key={link.href}
                  className="last:odd:col-span-2 tablet:last:odd:col-span-1"
                >
                  <FooterLink {...link} />
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="Legal"
            className="max-laptop:tablet:col-span-2 max-laptop:tablet:w-full"
          >
            <ul className="flex flex-col flex-wrap items-center gap-x-4 max-laptop:tablet:flex-row laptop:items-start">
              {site.footerLinks.map((link, index) => (
                <Fragment key={link.href}>
                  {index > 0 && (
                    <li
                      aria-hidden
                      className="hidden text-white/30 max-laptop:tablet:block"
                    >
                      |
                    </li>
                  )}
                  <li>
                    <FooterLink {...link} />
                  </li>
                </Fragment>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-center text-sm laptop:flex-row-reverse laptop:justify-between laptop:text-left">
          <p className="text-balance">{site.footerLegal}</p>
          <Copyright />
        </div>
      </div>
      <div className="pb-safe" />
    </footer>
  );
}

function FooterLink({ label, href }: NavItem) {
  return (
    <Link
      href={href}
      className="group/link inline-flex min-h-11 min-w-11 items-center rounded-sm hover:text-white active:text-white"
    >
      <span className="bg-linear-to-r from-ampy-cyan to-ampy-aqua bg-size-[0%_1px] bg-bottom-left bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover/link:bg-size-[100%_1px]">
        {label}
      </span>
    </Link>
  );
}

/** Renders nothing until the client supplies these (content/site.ts). */
function Contact() {
  const { email, phone, whatsapp, address } = site.contact;

  const links: NavItem[] = [];
  if (email) links.push({ label: email, href: `mailto:${email}` });
  if (phone) links.push({ label: phone, href: `tel:${phone}` });
  if (whatsapp)
    links.push({
      label: whatsapp,
      href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
    });
  links.push(...site.social);

  if (links.length === 0 && !address) return null;

  return (
    <address className="mt-4 text-sm not-italic">
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <FooterLink {...link} />
          </li>
        ))}
      </ul>
      {address && <p className="mt-2 max-w-xs">{address}</p>}
    </address>
  );
}

// Cached, because Next does not allow reading the clock while prerendering.
async function Copyright() {
  "use cache";
  cacheLife("days");

  const year = String(new Date().getFullYear());
  return <p>{site.copyright.replace("{year}", year)}</p>;
}
