"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** The id of the Home page section in the middle of the screen, if any. */
export function useActiveSection(ids: string[]) {
  const onHome = usePathname() === "/";
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join();

  useEffect(() => {
    if (!onHome) return;

    const visible = new Set<string>();
    const order = key.split(",");
    // A thin band across the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target.id);
          else visible.delete(target.id);
        }
        setActive(order.find((id) => visible.has(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    for (const id of order) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [onHome, key]);

  return onHome ? active : null;
}
