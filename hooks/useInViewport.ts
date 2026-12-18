"use client";

import { useEffect, useState, type RefObject } from "react";

/** Use it to mount and unmount 3D canvases, e.g. `useInViewport(ref, "200px")`. */
export function useInViewport(
  ref: RefObject<Element | null>,
  rootMargin = "0px",
) {
  const [inViewport, setInViewport] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => setInViewport(entries.at(-1)!.isIntersecting),
      { rootMargin },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      setInViewport(false); // a hidden page is not in view
    };
  }, [ref, rootMargin]);

  return inViewport;
}
