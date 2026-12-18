import { Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Fragment } from "react";

import { Logo } from "@/components/brand/Logo";
import { Swoosh } from "@/components/brand/motifs";
import { SOCIAL_NAMES, SocialIcon } from "@/components/contact/SocialIcon";
import { PauseAnimations } from "@/components/layout/PauseAnimations";
import { navItems } from "@/content/navigation";
import { site } from "@/content/site";
import type { NavItem } from "@/content/types";
import { readablePhone, whatsappUrl } from "@/lib/contact";

const NEW_TAB = { target: "_blank", rel: "noopener" };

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
          <PauseAnimations />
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
  const { social } = site;
  if (!email && !phone && !whatsapp && !address && social.length === 0)
    return null;

  return (
    <address className="mt-4 flex flex-col text-sm not-italic max-tablet:items-center">
      {email && (
        <ContactLink icon={Mail} href={`mailto:${email}`}>
          {email}
        </ContactLink>
      )}
      {phone && (
        <ContactLink icon={Phone} href={`tel:${phone}`}>
          {readablePhone(phone)}
        </ContactLink>
      )}
      {whatsapp && (
        <ContactLink
          icon={MessageCircle}
          href={whatsappUrl(whatsapp)}
          aria-label={`WhatsApp ${readablePhone(whatsapp)}`}
          {...NEW_TAB}
        >
          {readablePhone(whatsapp)}
        </ContactLink>
      )}
      {address && (
        <p className="mt-2 max-w-xs whitespace-pre-line">{address}</p>
      )}
      {social.length > 0 && (
        <ul className="mt-2 flex flex-wrap tablet:-ml-3">
          {social.map(({ platform, url }) => (
            <li key={url}>
              <a
                href={url}
                aria-label={SOCIAL_NAMES[platform]}
                {...NEW_TAB}
                className="grid size-11 place-items-center rounded-full hover:text-white active:text-white"
              >
                <SocialIcon platform={platform} className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </address>
  );
}

function ContactLink({
  icon: Icon,
  children,
  ...props
}: React.ComponentProps<"a"> & { icon: LucideIcon }) {
  return (
    <a
      {...props}
      className="inline-flex min-h-11 items-center gap-2.5 rounded-sm wrap-anywhere hover:text-white active:text-white"
    >
      <Icon aria-hidden className="size-4 shrink-0 text-ampy-cyan" />
      {children}
    </a>
  );
}

// Cached, because Next does not allow reading the clock while prerendering.
async function Copyright() {
  "use cache";
  cacheLife("days");

  const year = String(new Date().getFullYear());
  return <p>{site.copyright.replace("{year}", year)}</p>;
}
