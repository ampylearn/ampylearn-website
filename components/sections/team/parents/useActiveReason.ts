"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Which of the list's items crosses the middle of the screen. Above and below the
 * list it stays on the first or the last one.
 */
export function useActiveReason(list: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ active: 0, direction: 1 });

  useEffect(() => {
    if (!list.current) return;
    const items = [...list.current.children];
    const crossing = new Set<number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const index = items.indexOf(target);
          if (isIntersecting) crossing.add(index);
          else crossing.delete(index);
        }
        if (crossing.size === 0) return;
        // Two touch the line at once where they meet: always take the later one.
        const active = Math.max(...crossing);
        setState((current) =>
          current.active === active
            ? current
            : { active, direction: active > current.active ? 1 : -1 },
        );
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  }, [list]);

  return state;
}
