// Rounded, so server and browser print the same numbers.
const round = (value: number) => Math.round(value * 10) / 10;

const CLASSMATES = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2 + 0.2;
  const spread = index % 2 === 0 ? 1 : 0.72;
  return {
    x: round(160 + Math.cos(angle) * 84 * spread),
    y: round(96 + Math.sin(angle) * 58 * spread),
    dx: round(Math.cos(angle) * 44),
    dy: round(Math.sin(angle) * 34),
  };
});

/** The crowd drifts away: one pupil, one Educator, one question. */
export function DotsArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 180"
      className="absolute inset-0 size-full"
    >
      {CLASSMATES.map(({ x, y, dx, dy }) => (
        <circle
          key={`${x}-${y}`}
          className="dots-classmate"
          style={
            { "--dx": `${dx}px`, "--dy": `${dy}px` } as React.CSSProperties
          }
          cx={x}
          cy={y}
          r="9"
          fill="#b4c0d3"
        />
      ))}
      <path
        className="dots-line"
        pathLength={1}
        d="M120 112 H200"
        stroke="#08D4D4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g className="dots-pupil">
        <circle cx="160" cy="112" r="15" fill="#0363CB" />
        <circle
          cx="160"
          cy="112"
          r="21"
          fill="none"
          stroke="#0363CB"
          strokeWidth="2"
          opacity="0.25"
        />
      </g>
      <g className="dots-educator">
        <circle cx="200" cy="112" r="15" fill="#032778" />
        <circle cx="200" cy="112" r="5" fill="#EEAB2B" />
      </g>
      <g className="dots-bubble">
        <path
          d="M92 28 h44 a12 12 0 0 1 12 12 v22 a12 12 0 0 1 -12 12 h-14 l-6 12 l-6 -12 h-18 a12 12 0 0 1 -12 -12 v-22 a12 12 0 0 1 12 -12 Z"
          fill="#fff"
          stroke="#0363CB"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <text
          x="114"
          y="61"
          textAnchor="middle"
          fontSize="28"
          fontWeight="700"
          fill="#0363CB"
          className="font-display"
        >
          ?
        </text>
      </g>
    </svg>
  );
}
