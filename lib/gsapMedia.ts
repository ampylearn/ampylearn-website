/**
 * Media queries for gsap.matchMedia(), the standard pattern for every
 * responsive GSAP animation:
 *
 *   useGSAP(() => {
 *     gsap.matchMedia().add(media, (context) => {
 *       const { laptopUp, reduce } = context.conditions as MediaConditions;
 *       if (reduce) return;               // static, or a simple fade
 *       if (laptopUp) { ... }             // pin / scrub / horizontal
 *       else { ... }                      // simple vertical reveal
 *     });
 *   }, { scope: ref });
 *
 * Rule: pinned and horizontal scroll effects are `laptopUp` only. Mobile and
 * tablet get simpler vertical reveals. `reduce` always wins.
 */
export const media = {
  mobile: "(max-width: 767px)",
  tablet: "(min-width: 768px) and (max-width: 1023px)",
  laptopUp: "(min-width: 1024px)",
  reduce: "(prefers-reduced-motion: reduce)",
};

export type MediaConditions = Record<keyof typeof media, boolean>;
