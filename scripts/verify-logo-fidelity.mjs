// npm run brand:verify
// Proves the transparent logos are the client's logos: placed on white, every
// pixel must match the original.
import { join } from "node:path";

import sharp from "sharp";

import { LOGOS, OUT_DIR, SOURCE_DIR } from "./logo-files.mjs";

const MAX_DIFF = 3;
const MAX_MEAN = 0.5;

const raw = (image) => image.raw().toBuffer({ resolveWithObject: true });

for (const { name, source } of LOGOS) {
  const before = await raw(
    sharp(join(SOURCE_DIR, source)).removeAlpha().toColourspace("srgb"),
  );
  const after = await raw(sharp(join(OUT_DIR, `${name}.png`)).ensureAlpha());

  const sameSize =
    before.info.width === after.info.width &&
    before.info.height === after.info.height;
  let max = 0;
  let sum = 0;

  if (sameSize) {
    for (let i = 0; i < before.data.length; i++) {
      const pixel = Math.floor(i / 3) * 4;
      const alpha = after.data[pixel + 3] / 255;
      const onWhite = after.data[pixel + (i % 3)] * alpha + 255 * (1 - alpha);
      const diff = Math.abs(Math.round(onWhite) - before.data[i]);
      if (diff > max) max = diff;
      sum += diff;
    }
  }

  const mean = sum / before.data.length;
  const pass = sameSize && max <= MAX_DIFF && mean <= MAX_MEAN;
  console.log(
    `${name}: ${pass ? "PASS" : "FAIL"}  ${after.info.width}x${after.info.height}` +
      `  max difference ${max}  mean ${mean.toFixed(4)}`,
  );
  if (!pass) process.exitCode = 1;
}
