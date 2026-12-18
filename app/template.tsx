import { ViewTransition } from "react";

/**
 * Fades one page into the next: see "page transitions" in globals.css.
 *
 * View Transitions, not Motion: the browser fades pictures of the two pages, so no
 * element gets a transform. A transform around the page would break GSAP's pinned
 * sections and everything `sticky` while it runs, and Motion cannot keep the old
 * page for its exit. Browsers without them swap at once, as on Back and Forward,
 * where React leaves them out so that the old position is there immediately.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
