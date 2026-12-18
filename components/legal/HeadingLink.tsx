"use client";

import { toast } from "sonner";

/** Copies a link to the section. With a mouse it shows on hover and focus. */
export function HeadingLink({ id, heading }: { id: string; heading: string }) {
  const copy = async () => {
    const { origin, pathname } = window.location;
    const url = `${origin}${pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {
      // Not allowed here: the address bar still gets the link.
    }
  };

  return (
    <a
      href={`#${id}`}
      aria-label={`Copy link: ${heading}`}
      onClick={copy}
      className="grid size-11 shrink-0 place-items-center rounded-full text-ampy-royal transition-opacity hover:bg-surface focus-visible:opacity-100 active:bg-surface print:hidden [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/section:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:focus-visible:opacity-100"
    >
      <span aria-hidden className="text-xl leading-none font-semibold">
        #
      </span>
    </a>
  );
}
