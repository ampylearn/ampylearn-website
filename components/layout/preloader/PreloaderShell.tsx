import "./preloader.css";

import type { CSSProperties } from "react";
import { preload } from "react-dom";

import { logoSources } from "@/components/brand/Logo";

import { EMBLEM, WORDMARK } from "./anchors";
import { Glow } from "./overlays/Glow";
import { LensFlare } from "./overlays/LensFlare";
import { Shine } from "./overlays/Shine";
import { Spark } from "./overlays/Spark";
import { Preloader } from "./Preloader";

// Display sizes, matching preloader.css. On phones they are a little lower, so
// 3x screens take the 1x file: still sharp, a third of the bytes.
const EMBLEM_IMAGE = {
  ...logoSources.emblem,
  sizes:
    "(min-width: 90rem) 340px, (min-width: 64rem) 300px, (min-width: 48rem) 280px, 213px",
};
const WORDMARK_IMAGE = {
  ...logoSources.wordmark,
  sizes:
    "(min-width: 90rem) 680px, (min-width: 64rem) 600px, (min-width: 48rem) 520px, 266px",
};

/** The loader's markup, in the HTML from the server so it paints first. */
export function PreloaderShell() {
  for (const { src, srcSet, sizes } of [EMBLEM_IMAGE, WORDMARK_IMAGE]) {
    preload(src, {
      as: "image",
      fetchPriority: "high",
      imageSrcSet: srcSet,
      imageSizes: sizes,
    });
  }

  return (
    <Preloader label="Loading AmpyLearn">
      <div aria-hidden data-pl="bg" className="pl-bg" />

      {/* Silent: the logos change as it plays, and would be read again. */}
      <div aria-hidden data-pl="stage" className="pl-stage">
        <div aria-hidden data-pl="aura" className="pl-aura" />

        <div data-pl="emblem" className="pl-emblem">
          <Glow
            name="emblem-glow"
            at={EMBLEM.star}
            size="calc(var(--emblem) * 0.5)"
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- exact file */}
          <img {...EMBLEM_IMAGE} alt="AmpyLearn" fetchPriority="high" />
          <Shine
            name="step-light"
            kind="rise"
            mask={EMBLEM_IMAGE.src}
            region={EMBLEM.staircaseRegion}
          />
          <Shine name="emblem-shine" kind="sweep" mask={EMBLEM_IMAGE.src} />
          <LensFlare at={EMBLEM.star} />
        </div>

        <div data-pl="fly" className="pl-fly">
          <div
            data-pl="word"
            className="pl-word"
            style={
              {
                "--head-x": `${WORDMARK.head.x * 100}%`,
                "--head-y": `${WORDMARK.head.y * 100}%`,
              } as CSSProperties
            }
          >
            <Glow
              name="word-glow"
              at={WORDMARK.star}
              size="calc(var(--word) * 0.18)"
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- exact file */}
            <img {...WORDMARK_IMAGE} alt="AmpyLearn" fetchPriority="high" />
            <Shine name="word-shine" kind="sweep" mask={WORDMARK_IMAGE.src} />
            <Spark />
          </div>
        </div>
      </div>

      <div aria-hidden data-pl="journey" className="pl-dot" />
      <button type="button" data-pl="skip" className="pl-skip">
        Skip
      </button>
    </Preloader>
  );
}
