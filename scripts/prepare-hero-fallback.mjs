// A transparent PNG of the 3D hero → public/hero/hero-fallback.webp (1600px, under 120 KB).
import { writeFileSync } from "node:fs";

import sharp from "sharp";

const MAX_BYTES = 120_000;
const source = process.argv[2];
if (!source) throw new Error("Usage: npm run hero:fallback -- <png>");

for (let quality = 86; quality >= 50; quality -= 4) {
  const webp = await sharp(source)
    .resize({ width: 1600 })
    .webp({ quality, alphaQuality: 80, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  if (webp.info.size > MAX_BYTES) continue;
  writeFileSync("public/hero/hero-fallback.webp", webp.data);
  console.log(`quality ${quality}`, webp.info);
  process.exit(0);
}
throw new Error("Still over 120 KB at quality 50");
