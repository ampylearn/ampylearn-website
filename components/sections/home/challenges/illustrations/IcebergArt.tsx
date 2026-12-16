const BASE =
  "M76 62 L246 62 L270 96 L232 138 L190 172 L146 168 L98 142 L60 100 Z";

/** What is asked for above the water, what is needed below. */
export function IcebergArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 180"
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id="ice-base" x1="0" y1="1" x2="0.4" y2="0">
          <stop offset="0" stopColor="#0363CB" />
          <stop offset="1" stopColor="#08D4D4" />
        </linearGradient>
        <clipPath id="ice-rise">
          <rect className="ice-rise" x="40" y="60" width="250" height="116" />
        </clipPath>
      </defs>
      <rect
        x="-400"
        y="62"
        width="1120"
        height="118"
        fill="#0363cb"
        opacity="0.06"
      />
      {/* Tip, with a page of homework */}
      <path
        d="M112 62 L138 30 L160 10 L186 26 L214 62 Z"
        fill="#fff"
        stroke="#b9c8de"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <g fill="none" stroke="#8c9ab5" strokeWidth="2" strokeLinecap="round">
        <rect x="151" y="28" width="22" height="28" rx="2.5" fill="#f3f5f9" />
        <path d="M156 36 h12 M156 42 h12 M156 48 h7" />
      </g>
      {/* Hidden base: grey, then lit from the bottom up */}
      <path d={BASE} fill="#dbe3ee" />
      <g clipPath="url(#ice-rise)">
        <path d={BASE} fill="url(#ice-base)" />
        <path
          d="M160 62 L190 172 L232 138 L246 62 Z"
          fill="#fff"
          opacity="0.14"
        />
        <path
          d="M76 62 L128 108 L146 168 L98 142 L60 100 Z"
          fill="#001050"
          opacity="0.14"
        />
      </g>
      <path
        d="M0 62 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"
        fill="none"
        stroke="#08D4D4"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
