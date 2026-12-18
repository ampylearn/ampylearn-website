import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { STAR_8 } from "@/components/brand/motifs/paths";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

const NAVY = "#032778";
const ROYAL = "#0363cb";
const GOLD = "#eeab2b";
const BAR =
  "linear-gradient(90deg, #032778, #0363cb 35%, #08d4d4 75%, #0bebd8)";

/** Read at build time: Next makes these images when it builds. */
function assets() {
  const root = process.cwd();
  const font = readFileSync(join(root, "assets/fonts/Fraunces-SemiBold.ttf"));
  const png = readFileSync(join(root, "public/brand/wordmark.png"));
  // The PNG's own size (IHDR), so that the logo keeps its exact proportions.
  const logo = {
    src: `data:image/png;base64,${png.toString("base64")}`,
    ratio: png.readUInt32BE(16) / png.readUInt32BE(20),
  };
  return { font, logo };
}

type Logo = ReturnType<typeof assets>["logo"];

function Wordmark({ logo, width }: { logo: Logo; width: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- not a page
    <img
      src={logo.src}
      alt=""
      width={width}
      height={Math.round(width / logo.ratio)}
    />
  );
}

function Star({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d={STAR_8} fill={GOLD} />
    </svg>
  );
}

function render(body: React.ReactNode, font: Buffer) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#fff",
        color: NAVY,
        fontFamily: "Fraunces",
      }}
    >
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {body}
      </div>
      <div style={{ height: 20, background: BAR }} />
    </div>,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [{ name: "Fraunces", data: font, weight: 600, style: "normal" }],
    },
  );
}

/** A page's share picture: logo, headline (and a line under it), brand bar. */
export function shareImage(
  headline: string,
  { star = false, line }: { star?: boolean; line?: string } = {},
) {
  const { font, logo } = assets();

  return render(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 56,
        padding: "64px 80px 0",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Wordmark logo={logo} width={360} />
        {star && <Star size={96} />}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ fontSize: 68, lineHeight: 1.15 }}>{headline}</div>
        {line && (
          <div style={{ fontSize: 34, lineHeight: 1.3, color: ROYAL }}>
            {line}
          </div>
        )}
      </div>
    </div>,
    font,
  );
}

/** The default: the logo and the gold star, no text. */
export function brandShareImage() {
  const { font, logo } = assets();

  return render(
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
      }}
    >
      <Wordmark logo={logo} width={720} />
      <Star size={120} />
    </div>,
    font,
  );
}
