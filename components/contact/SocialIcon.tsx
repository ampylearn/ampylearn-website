import type { SocialLink } from "@/content/types";

export const SOCIAL_NAMES: Record<SocialLink["platform"], string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  x: "X",
};

/** Plain drawings on a 24×24 grid: lucide-react has no brand icons. */
const SHAPES: Record<SocialLink["platform"], React.ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" strokeWidth="1" />
    </g>
  ),
  facebook: (
    <path d="M13.6 21.5v-8h2.8l.5-3.4h-3.3V8c0-1 .4-1.7 1.8-1.7H17V3.2c-.3 0-1.3-.2-2.4-.2-2.5 0-4.3 1.6-4.3 4.4v2.7H7.4v3.4h2.9v8z" />
  ),
  youtube: (
    <path
      fillRule="evenodd"
      d="M5 5h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm5 3.7v6.6l5.6-3.3Z"
    />
  ),
  linkedin: (
    <path d="M3.4 9h3.8v12H3.4zM5.3 3.1a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM9.6 9h3.6v1.7c.6-1 1.8-2 3.7-2 3.8 0 4.5 2.4 4.5 5.7V21h-3.8v-5.9c0-1.5 0-3.2-2-3.2s-2.2 1.5-2.2 3.1v6H9.6z" />
  ),
  x: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      d="M4 4l16 16M20 4L4 20"
    />
  ),
};

export function SocialIcon({
  platform,
  className,
}: {
  platform: SocialLink["platform"];
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      {SHAPES[platform]}
    </svg>
  );
}
