import { logoSources } from "@/components/brand/Logo";

const W = 46;
const H = 28;
const GAP = 4;
const LEFT = 62;
const FLOOR = 162;

const block = (column: number, row: number) => ({
  x: LEFT + column * (W + GAP),
  y: FLOOR - H - row * (H + GAP),
});

/** A staircase of blocks, one missing near the bottom. */
const FIXED = [
  ...[0, 1, 2, 3].map((column) => ({ column, row: 0 })),
  { column: 1, row: 1 },
];
const LEANING = [
  { column: 3, row: 1 },
  { column: 2, row: 2 },
  { column: 3, row: 2 },
  { column: 3, row: 3 },
];
const MISSING = block(2, 1);
/** The emblem on the gold block. */
const EMBLEM = 31;
const FILLS = ["#032778", "#0363CB", "#0090F0", "#08D4D4"];

export function BlocksArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 180"
      className="absolute inset-0 size-full"
    >
      <path
        d="M40 165 H280"
        stroke="#d5deec"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {FIXED.map((item) => (
        <Block key={`${item.column}-${item.row}`} {...item} />
      ))}
      <rect
        {...MISSING}
        width={W}
        height={H}
        rx="5"
        fill="#fff"
        stroke="#b9c8de"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <g className="blocks-leaning">
        {LEANING.map((item) => (
          <Block key={`${item.column}-${item.row}`} {...item} />
        ))}
      </g>
      <g className="blocks-missing">
        <rect {...MISSING} width={W} height={H} rx="5" fill="#EEAB2B" />
        <image
          href={logoSources.emblem.src}
          x={MISSING.x + (W - EMBLEM) / 2}
          y={MISSING.y + (H - EMBLEM) / 2}
          width={EMBLEM}
          height={EMBLEM}
        />
      </g>
    </svg>
  );
}

function Block({ column, row }: { column: number; row: number }) {
  return (
    <rect
      {...block(column, row)}
      width={W}
      height={H}
      rx="5"
      fill={FILLS[row]}
    />
  );
}
