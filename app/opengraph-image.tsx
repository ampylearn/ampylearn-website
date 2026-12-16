import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { hero } from "@/content/home";
import { site } from "@/content/site";

export const alt = `${site.brand}: ${hero.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  // Sync, so that Next can make the image at build time.
  const root = process.cwd();
  const font = readFileSync(join(root, "assets/fonts/Fraunces-SemiBold.ttf"));
  const logo = readFileSync(join(root, "public/brand/wordmark.png"), "base64");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#fff",
        color: "#032778",
        fontFamily: "Fraunces",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 56,
          padding: "64px 80px 0",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- not a page */}
        <img
          src={`data:image/png;base64,${logo}`}
          alt=""
          width={360}
          height={120}
        />
        <div style={{ fontSize: 68, lineHeight: 1.15 }}>{hero.headline}</div>
      </div>
      <div
        style={{
          height: 20,
          background:
            "linear-gradient(90deg, #032778, #0363cb 35%, #08d4d4 75%, #0bebd8)",
        }}
      />
    </div>,
    {
      ...size,
      fonts: [{ name: "Fraunces", data: font, weight: 600, style: "normal" }],
    },
  );
}
