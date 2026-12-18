import type { CSSProperties } from "react";

import { StarBurst } from "@/components/brand/motifs";
import {
  LAYOUTS,
  NEIGHBOURS,
  PILL_GAP,
  type LayoutName,
} from "@/components/three/constellation/config";
import { cn } from "@/lib/utils";

import { InstitutionPill } from "./InstitutionPill";

const SHOWN_ON: Record<LayoutName, string> = {
  mobile: "tablet:hidden",
  tablet: "max-tablet:hidden laptop:hidden",
  laptop: "max-laptop:hidden",
};
const LAYOUT_NAMES = Object.keys(LAYOUTS) as LayoutName[];

/**
 * The constellation without WebGL: SVG and HTML at the same positions as the 3D
 * scene. All that low-end and reduced-motion visitors get.
 */
export function ConstellationFallback({
  names,
  lines,
}: {
  names: string[];
  /** False while the 3D scene is on its way: there the lines draw themselves. */
  lines: boolean;
}) {
  const { mobile, tablet, laptop } = LAYOUTS;

  return (
    <>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-700",
          !lines && "opacity-0",
        )}
      >
        {LAYOUT_NAMES.map((layout) => (
          <Lines key={layout} layout={layout} />
        ))}
      </svg>

      {/* As tall as the 3D star: see STAR_SCALE */}
      <StarBurst className="absolute top-1/2 left-1/2 size-[74px] -translate-1/2 tablet:size-[92px] laptop:size-[107px] desktop:size-[148px]" />

      {names.map((name, index) => (
        <div
          key={name}
          style={
            {
              "--x-m": `${mobile[index].x}%`,
              "--y-m": `${mobile[index].y}%`,
              "--x-t": `${tablet[index].x}%`,
              "--y-t": `${tablet[index].y}%`,
              "--x-l": `${laptop[index].x}%`,
              "--y-l": `${laptop[index].y}%`,
              "--gap": `${PILL_GAP}px`,
            } as CSSProperties
          }
          className="absolute top-(--y-m) left-(--x-m) tablet:top-(--y-t) tablet:left-(--x-t) laptop:top-(--y-l) laptop:left-(--x-l)"
        >
          <span className="absolute size-[75px] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(8_212_212/0.6),rgb(8_212_212/0.2)_40%,transparent)]" />
          <span className="absolute size-[18px] -translate-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--color-ampy-sky),var(--color-ampy-royal)_60%)]" />
          <InstitutionPill
            index={index}
            name={name}
            className={cn(
              "absolute -translate-x-1/2",
              // Phones and tablets share their sides.
              mobile[index].side === 1 ? "top-(--gap)" : "bottom-(--gap)",
              laptop[index].side === 1
                ? "laptop:top-(--gap) laptop:bottom-auto"
                : "laptop:top-auto laptop:bottom-(--gap)",
            )}
          />
        </div>
      ))}
    </>
  );
}

function Lines({ layout }: { layout: LayoutName }) {
  const nodes = LAYOUTS[layout];

  return (
    <g className={SHOWN_ON[layout]} fill="none">
      {nodes.map(({ x, y }, index) => {
        const id = `constellation-${layout}-${index}`;
        return (
          <g key={id}>
            <linearGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              x1={x}
              y1={y}
              x2="50"
              y2="50"
            >
              <stop stopColor="#0363CB" />
              <stop offset="1" stopColor="#08D4D4" />
            </linearGradient>
            <path
              d={`M${x} ${y}L50 50`}
              stroke={`url(#${id})`}
              strokeWidth="1.75"
              opacity="0.7"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
      {NEIGHBOURS.map(([a, b]) => (
        <path
          key={`${a}-${b}`}
          d={`M${nodes[a].x} ${nodes[a].y}L${nodes[b].x} ${nodes[b].y}`}
          stroke="#0363CB"
          opacity="0.25"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}
