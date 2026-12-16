/** How far below the screen an element counts as near. */
const MARGIN_PX = 500;

/**
 * Runs `callback` once the element is about to scroll into view. Setting up
 * every animation at page load would freeze slow phones. Returns a cleanup.
 */
export function whenNear(element: Element, callback: () => void) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      // Also when it is already above: a jump can skip past it.
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      observer.disconnect();
      callback();
    },
    { rootMargin: `0px 0px ${MARGIN_PX}px` },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
