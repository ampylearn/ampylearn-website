import type { ReactNode } from "react";

const NAVY = "#032778";
const ROYAL = "#0363CB";
const CYAN = "#08D4D4";
const GOLD = "#EEAB2B";

/** The area under a curve between two limits: a definite integral. */
function IntegralArt() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round">
      <path
        d="M8 20.5V12C11 7.5 14 12.5 18 7.5V20.5Z"
        fill={CYAN}
        fillOpacity="0.35"
      />
      <path d="M8 20.5V12M18 20.5V7.5" stroke={GOLD} strokeWidth="1.8" />
      <path d="M3 2.5V20.5H22" stroke={NAVY} strokeWidth="2" />
      <path d="M4.5 17C9 4 13 15.5 21.5 4" stroke={ROYAL} strokeWidth="2.2" />
    </svg>
  );
}

function AtomArt() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6">
      <ellipse cx="12" cy="12" rx="10.5" ry="4.2" stroke={ROYAL} />
      <g transform="rotate(60 12 12)">
        <ellipse cx="12" cy="12" rx="10.5" ry="4.2" stroke={CYAN} />
      </g>
      <g transform="rotate(120 12 12)">
        <ellipse cx="12" cy="12" rx="10.5" ry="4.2" stroke={NAVY} />
      </g>
      <circle cx="12" cy="12" r="2.8" fill={GOLD} />
    </svg>
  );
}

/** A water molecule: one oxygen, two hydrogens. */
function WaterArt() {
  return (
    <svg viewBox="0 0 24 24" fill="none">
      <path
        d="M4.5 17 12 9.5l7.5 7.5"
        stroke={NAVY}
        strokeOpacity="0.35"
        strokeWidth="2.4"
      />
      <circle cx="12" cy="9" r="6.2" fill={ROYAL} />
      <circle cx="4.6" cy="17.4" r="3.8" fill={CYAN} />
      <circle cx="19.4" cy="17.4" r="3.8" fill={CYAN} />
      <circle cx="9.9" cy="6.8" r="1.7" fill="#fff" fillOpacity="0.75" />
    </svg>
  );
}

/** [x, y on one strand, y on the other] */
const RUNGS = [
  [6, 17.66, 6.34],
  [10, 20, 4],
  [14, 17.66, 6.34],
  [22, 6.34, 17.66],
  [26, 4, 20],
  [30, 6.34, 17.66],
  [38, 17.66, 6.34],
  [42, 20, 4],
  [46, 17.66, 6.34],
  [54, 6.34, 17.66],
  [58, 4, 20],
] as const;
const RUNG_COLORS = [GOLD, CYAN, ROYAL];

function DnaArt() {
  return (
    <svg viewBox="0 0 64 24" fill="none" className="subject-dna">
      {RUNGS.map(([x, from, to], index) => (
        <path
          key={x}
          d={`M${x} ${from}V${to}`}
          stroke={RUNG_COLORS[index % RUNG_COLORS.length]}
          strokeWidth="1.8"
        />
      ))}
      <g strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M2 12L4 15.06L6 17.66L8 19.39L10 20L12 19.39L14 17.66L16 15.06L18 12L20 8.94L22 6.34L24 4.61L26 4L28 4.61L30 6.34L32 8.94L34 12L36 15.06L38 17.66L40 19.39L42 20L44 19.39L46 17.66L48 15.06L50 12L52 8.94L54 6.34L56 4.61L58 4L60 4.61L62 6.34"
          stroke={CYAN}
        />
        <path
          d="M2 12L4 8.94L6 6.34L8 4.61L10 4L12 4.61L14 6.34L16 8.94L18 12L20 15.06L22 17.66L24 19.39L26 20L28 19.39L30 17.66L32 15.06L34 12L36 8.94L38 6.34L40 4.61L42 4L44 4.61L46 6.34L48 8.94L50 12L52 15.06L54 17.66L56 19.39L58 20L60 19.39L62 17.66"
          stroke={NAVY}
        />
      </g>
    </svg>
  );
}

const ICONS: Record<string, ReactNode> = {
  Physics: (
    <>
      <AtomArt />
      <span>
        E=mc<sup>2</sup>
      </span>
    </>
  ),
  Chemistry: (
    <>
      <WaterArt />
      <span>
        H<sub>2</sub>O
      </span>
    </>
  ),
  Mathematics: (
    <>
      <IntegralArt />
      <span className="subject-integral">
        <span className="subject-integral-sign">∫</span>
        <span className="subject-limits">
          <i>b</i>
          <i>a</i>
        </span>
        <i>f</i>(<i>x</i>) <i>dx</i>
      </span>
    </>
  ),
  Biology: <DnaArt />,
};

/** A subject's picture and formula, for the orbit's chips (see orbit.css). */
export function SubjectIcon({ subject }: { subject: string }) {
  const icon = ICONS[subject];
  return icon ? (
    <span className="subject-icon font-display">{icon}</span>
  ) : null;
}
