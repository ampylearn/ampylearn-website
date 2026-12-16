import { cn } from "@/lib/utils";

type ProgressStepsProps = {
  count: number;
  /** -1 before the first card. */
  current: number;
  onSelect: (index: number) => void;
  /** Small pill for tablets. */
  mini?: boolean;
};

/** The logo's staircase: one step fills per card. */
export function ProgressSteps({
  count,
  current,
  onSelect,
  mini = false,
}: ProgressStepsProps) {
  return (
    <div
      className={cn(
        "mx-auto flex items-end",
        mini
          ? "w-fit gap-1 rounded-full glass bg-white/90 px-4 py-1 shadow-soft"
          : "w-full max-w-[560px] gap-2",
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Go to challenge ${index + 1}`}
          aria-current={index === current ? "step" : undefined}
          onClick={() => onSelect(index)}
          className={cn(
            "group flex cursor-pointer flex-col items-center justify-end gap-1 rounded-sm",
            mini ? "h-11 w-11 pb-2.5" : "h-[72px] flex-1",
          )}
        >
          {!mini && (
            <span
              aria-hidden
              data-number={`0${index + 1}`}
              className={cn(
                "text-xs font-bold text-muted-ink transition-colors group-hover:text-ampy-royal before:content-[attr(data-number)]",
                index === current && "text-ampy-royal",
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              "relative block w-full overflow-hidden bg-border-soft",
              mini ? "rounded-[3px]" : "rounded-md",
            )}
            style={{ height: mini ? 5 + index * 4 : 10 + index * 9 }}
          >
            <span
              className={cn(
                "absolute inset-0 origin-left bg-linear-to-r from-ampy-royal to-ampy-cyan transition-transform duration-500 ease-out motion-reduce:transition-none",
                index > current && "scale-x-0",
              )}
            />
          </span>
        </button>
      ))}
    </div>
  );
}
