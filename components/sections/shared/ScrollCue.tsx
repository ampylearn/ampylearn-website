import { cn } from "@/lib/utils";

/** Mouse outline at the bottom of a hero, on tall laptop screens and up. */
export function ScrollCue({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 40"
      className={cn(
        "absolute bottom-5 left-1/2 hidden h-9 -translate-x-1/2 text-ampy-royal/60 laptop:[@media(min-height:820px)]:block",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="1.5" y="1.5" width="21" height="37" rx="10.5" />
      <circle
        cx="12"
        cy="11"
        r="2.5"
        fill="currentColor"
        stroke="none"
        className="motion-safe:animate-scroll-cue"
      />
    </svg>
  );
}
