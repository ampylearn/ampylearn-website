// npm run brand:prepare
// Makes the white background of the client's logos transparent, without
// changing the artwork: on white, the result reproduces the original.
import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

import { LOGOS, OUT_DIR, SOURCE_DIR } from "./logo-files.mjs";

/** The WebPs drop all noise up to 3/255: invisible, and half the bytes. */
const WEBP_SPECKLE = 3;
// Nearly all the bytes are in the alpha channel, so it is slightly lossy.
const WEBP = { quality: 85, alphaQuality: 50, effort: 6 };

/** "Colour to alpha" against white, as in GIMP. */
function whiteToAlpha(rgb, speckle) {
  const pixels = rgb.length / 3;
  const rgba = Buffer.alloc(pixels * 4);

  for (let i = 0; i < pixels; i++) {
    const color = rgb.subarray(i * 3, i * 3 + 3);
    const alpha = 255 - Math.min(...color); // least opacity that works on white
    if (alpha <= speckle) continue; // stays fully transparent

    for (let c = 0; c < 3; c++) {
      rgba[i * 4 + c] = Math.round(((color[c] - (255 - alpha)) / alpha) * 255);
    }
    rgba[i * 4 + 3] = alpha;
  }
  return rgba;
}

await mkdir(OUT_DIR, { recursive: true });

for (const { name, source, width, height, width1x, speckle } of LOGOS) {
  const { data, info } = await sharp(join(SOURCE_DIR, source))
    .removeAlpha() // some exports carry a broken alpha channel
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== width || info.height !== height || info.channels !== 3)
    throw new Error(`${source}: expected ${width}x${height} RGB`);

  const transparent = (limit) =>
    sharp(whiteToAlpha(data, limit), { raw: { width, height, channels: 4 } });

  const files = {
    [`${name}.png`]: transparent(speckle).png({ compressionLevel: 9 }),
    [`${name}@2x.webp`]: transparent(WEBP_SPECKLE).webp(WEBP),
    [`${name}.webp`]: transparent(WEBP_SPECKLE)
      .resize(width1x, Math.round((width1x * height) / width), {
        kernel: "lanczos3",
      })
      .webp(WEBP),
  };
  for (const [file, image] of Object.entries(files)) {
    const path = join(OUT_DIR, file);
    await image.toFile(path);
    const { size } = await stat(path);
    console.log(`${file.padEnd(18)} ${(size / 1024).toFixed(0)} KB`);
  }
}
