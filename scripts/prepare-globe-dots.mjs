// A land outline (GeoJSON) → the globe's dots: rows of [latitude, [longitudes]].
// Source: Natural Earth, public domain: geojson/ne_110m_land.geojson in
// https://github.com/nvkelso/natural-earth-vector
import { readFileSync, writeFileSync } from "node:fs";

const OUT = "components/sections/team/experience/land-dots.json";
const STEP = 3.2; // degrees between dots
const SOUTH = -57; // without Antarctica

const source = process.argv[2];
if (!source)
  throw new Error("Usage: node scripts/prepare-globe-dots.mjs <land.geojson>");

const rings = JSON.parse(readFileSync(source, "utf8")).features.flatMap(
  ({ geometry: { type, coordinates } }) =>
    type === "Polygon" ? coordinates : coordinates.flat(),
);

/** Even-odd rule over every ring, so lakes stay empty. */
function isLand(lon, lat) {
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[j];
      if (
        y1 > lat !== y2 > lat &&
        lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1
      )
        inside = !inside;
    }
  }
  return inside;
}

const round = (value) => Math.round(value * 10) / 10;
const rows = [];
for (let lat = SOUTH; lat < 84; lat += STEP) {
  // Fewer dots towards the poles, to keep them evenly spread on the sphere.
  const count = Math.round((360 / STEP) * Math.cos((lat * Math.PI) / 180));
  const lons = Array.from(
    { length: count },
    (_, i) => (i * 360) / count - 180,
  ).filter((lon) => isLand(lon, lat));
  if (lons.length > 0) rows.push([round(lat), lons.map(round)]);
}

const json = JSON.stringify(rows);
writeFileSync(OUT, `${json}\n`);
console.log(
  `${rows.flatMap(([, lons]) => lons).length} dots, ${json.length} bytes`,
);
