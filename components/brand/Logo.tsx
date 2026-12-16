import { cn } from "@/lib/utils";

/** Made from the client's files by `npm run brand:prepare`. */
export const logoSources = {
  wordmark: {
    src: "/brand/wordmark.webp",
    srcSet: "/brand/wordmark.webp 800w, /brand/wordmark@2x.webp 1600w",
    width: 1600,
    height: 533,
  },
  emblem: {
    src: "/brand/emblem.webp",
    srcSet: "/brand/emblem.webp 640w, /brand/emblem@2x.webp 1254w",
    width: 1254,
    height: 1254,
  },
} as const;

const DISPLAY = {
  wordmark: {
    className: "h-auto w-36 tablet:w-44 laptop:w-48",
    sizes: "(min-width: 64rem) 12rem, (min-width: 48rem) 11rem, 9rem",
  },
  emblem: {
    className: "h-auto w-12 tablet:w-14",
    sizes: "(min-width: 48rem) 3.5rem, 3rem",
  },
} as const;

type LogoProps = {
  variant?: keyof typeof logoSources;
  /** Set in the header: loads at once. */
  priority?: boolean;
  /** Pass this too whenever `className` changes the rendered width. */
  sizes?: string;
  className?: string;
};

/**
 * The logos are transparent, but their navy is unreadable on dark surfaces:
 * there, put them on a white chip (see Footer).
 */
export function Logo({
  variant = "wordmark",
  priority = false,
  sizes,
  className,
}: LogoProps) {
  const display = DISPLAY[variant];

  return (
    // A plain <img>: next/image would re-encode the logo, and the preloader
    // hands over to this exact file, already downloaded.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...logoSources[variant]}
      alt="AmpyLearn"
      sizes={sizes ?? display.sizes}
      loading={priority ? "eager" : "lazy"}
      className={cn(display.className, className)}
    />
  );
}
