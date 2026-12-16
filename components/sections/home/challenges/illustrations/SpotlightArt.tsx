import { ClimberIcon } from "@/components/brand/motifs";

/** The spotlight swings from the lectern to the pupil. */
export function SpotlightArt() {
  return (
    <div aria-hidden className="absolute inset-0 flex justify-center">
      <div className="relative aspect-[16/9] h-full shrink-0">
        <svg viewBox="0 0 320 180" className="absolute inset-0 size-full">
          <defs>
            <linearGradient id="spot-cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#EEAB2B" stopOpacity="0.6" />
              <stop offset="1" stopColor="#EEAB2B" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path
            d="M24 160 H296"
            stroke="#d5deec"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g className="spot-beam">
            <path
              d="M154 14 L166 14 L204 172 L116 172 Z"
              fill="url(#spot-cone)"
            />
            <path d="M150 4 h20 l5 15 h-30 Z" fill="#032778" />
          </g>
          {/* Lectern */}
          <g className="spot-lectern">
            <path d="M66 92 L114 84 L118 96 L70 104 Z" fill="#8c9ab5" />
            <path
              d="M72 88 L90 80 L108 82 L92 90 Z"
              fill="#fff"
              stroke="#8c9ab5"
              strokeWidth="2"
            />
            <path d="M84 102 h20 l5 58 h-30 Z" fill="#a9b5ca" />
          </g>
          <circle
            className="spot-halo"
            cx="226"
            cy="118"
            r="44"
            fill="#08D4D4"
          />
        </svg>
        <ClimberIcon className="spot-pupil absolute top-[44%] left-[60%] h-[45%] w-[22%]" />
      </div>
    </div>
  );
}
