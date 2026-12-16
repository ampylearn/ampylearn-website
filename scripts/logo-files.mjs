// Shared by prepare-logo-assets.mjs and verify-logo-fidelity.mjs
export const SOURCE_DIR = "brand-source"; // the client's files: never edit these
export const OUT_DIR = "public/brand";

/**
 * speckle: pixels needing this opacity or less (out of 255) are background
 * noise and become fully transparent. The wordmark JPEG's whole background is
 * off-white, so erasing 3/255 there would break the fidelity limit on its own.
 */
export const LOGOS = [
  {
    name: "emblem",
    source: "ampylearn-logo-emblem.png",
    width: 1254,
    height: 1254,
    width1x: 640,
    speckle: 3,
  },
  {
    name: "wordmark",
    source: "ampylearn-logo-wordmark.jpg",
    width: 1600,
    height: 533,
    width1x: 800,
    speckle: 1,
  },
];
