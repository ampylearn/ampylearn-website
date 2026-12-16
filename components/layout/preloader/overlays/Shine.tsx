type ShineProps = {
  name: string;
  /** The logo itself is the mask, so the light stays on the artwork. */
  mask: string;
  /** Limits the light to part of the logo. */
  region?: readonly (readonly [number, number])[];
  /** "sweep": a diagonal band moving right. "rise": a band moving up. */
  kind: "sweep" | "rise";
};

/** Light gliding over a logo. It never touches the image. */
export function Shine({ name, mask, region, kind }: ShineProps) {
  return (
    <div
      aria-hidden
      data-pl={name}
      className="pl-shine"
      style={{
        maskImage: `url("${mask}")`,
        WebkitMaskImage: `url("${mask}")`,
        clipPath:
          region &&
          `polygon(${region.map(([x, y]) => `${x * 100}% ${y * 100}%`).join()})`,
      }}
    >
      <div data-band className={`pl-band pl-band-${kind}`} />
    </div>
  );
}
