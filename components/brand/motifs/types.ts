export type MotifProps = {
  className?: string;
  /** Accessible name. Without it the motif is decorative (aria-hidden). */
  title?: string;
};

export const a11y = (title?: string) =>
  title
    ? ({ role: "img", "aria-label": title } as const)
    : ({ "aria-hidden": true } as const);
