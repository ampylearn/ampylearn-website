"use client";

import { useEffect, useState } from "react";

type Options = {
  /** False turns it off, e.g. on pages without these sections. */
  enabled?: boolean;
  /** Shrinks the screen to the band a section must cross. */
  rootMargin?: string;
};

/** The id of the section in the middle of the screen, if any. */
export function useSectionInView(
  ids: string[],
  { enabled = true, rootMargin = "-45% 0px -50% 0px" }: Options = {},
) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join();

  useEffect(() => {
    if (!enabled) return;

    const visible = new Set<string>();
    const order = key.split(",");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target.id);
          else visible.delete(target.id);
        }
        setActive(order.find((id) => visible.has(id)) ?? null);
      },
      { rootMargin },
    );

    for (const id of order) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [enabled, key, rootMargin]);

  return enabled ? active : null;
}
