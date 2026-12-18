import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { cn } from "@/lib/utils";

type TeamSectionProps = {
  id: string;
  title: string;
  /** Decorative, above the h2. */
  icon?: React.ReactNode;
  /** Words of `title` in the brand gradient. */
  highlight?: string[];
  surface?: boolean;
  headingClassName?: string;
  children: React.ReactNode;
};

/**
 * The page's shared section frame: background, spacing and h2. Headings are
 * centred up to tablet, left-aligned from laptop. Anchors need no scroll margin:
 * <html> already has the header height as scroll-padding-top.
 */
export function TeamSection({
  id,
  title,
  icon,
  highlight,
  surface = false,
  headingClassName,
  children,
}: TeamSectionProps) {
  const headingId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("relative section-y", surface && "bg-surface")}
    >
      <div className="container-ampy">
        <div className="mx-auto tablet:max-w-[680px] laptop:max-w-none">
          {icon && (
            <div
              aria-hidden
              className="mb-4 flex justify-center laptop:justify-start"
            >
              {icon}
            </div>
          )}
          <SplitHeadline
            id={headingId}
            highlight={highlight}
            className={cn(
              "text-center text-h2 font-semibold laptop:text-left",
              headingClassName,
            )}
          >
            {title}
          </SplitHeadline>
          <div className="mt-8 laptop:mt-12">{children}</div>
        </div>
      </div>
    </section>
  );
}
