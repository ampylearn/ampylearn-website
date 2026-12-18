"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** It would cover the booking form, or the contact page's own WhatsApp card. */
const NOT_ON = ["/book", "/contact"];

/**
 * Floats bottom-left above the sticky CTA bar, bottom-right from laptop up. Steps
 * aside for dialogs, the menu and the footer, which has its own WhatsApp link.
 */
export function WhatsAppButton({ href }: { href: string }) {
  const overlayOpen = useAppStore(
    (state) => state.bookingOpen || state.menuOpen,
  );
  const [atFooter, setAtFooter] = useState(false);
  const hidden = NOT_ON.includes(usePathname()) || overlayOpen || atFooter;

  useEffect(() => {
    const footer = document.querySelector("[data-site-footer]");
    if (!footer) return;
    const observer = new IntersectionObserver((entries) =>
      setAtFooter(entries.at(-1)!.isIntersecting),
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <aside aria-label="WhatsApp" inert={hidden} className="print:hidden">
      <a
        href={href}
        target="_blank"
        rel="noopener"
        aria-label="Chat on WhatsApp"
        className={cn(
          "site-whatsapp fixed bottom-[calc(var(--cta-bar-h)+12px)] left-4 z-20 grid size-14 place-items-center rounded-full bg-ampy-royal text-white shadow-lift ring-2 ring-white transition-[opacity,scale] duration-200 hover:scale-105 active:scale-95 laptop:right-6 laptop:bottom-6 laptop:left-auto",
          hidden && "opacity-0",
        )}
      >
        <MessageCircle aria-hidden className="size-7" />
      </a>
    </aside>
  );
}
