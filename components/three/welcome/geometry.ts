import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  MathUtils,
  Vector3,
} from "three";

/* The tools the mentor is modelled with. */

export type Point = [x: number, y: number, z: number];
/** [position, value] pairs, in rising order of position. */
export type Table = readonly (readonly [at: number, value: number])[];

/** Reads a table as a smooth curve that never overshoots its values. */
export function read(table: Table, at: number) {
  const last = table.length - 1;
  if (at <= table[0][0]) return table[0][1];
  if (at >= table[last][0]) return table[last][1];
  const i = table.findIndex(([position]) => position > at) - 1;
  const slope = (k: number) =>
    (table[k + 1][1] - table[k][1]) / (table[k + 1][0] - table[k][0]);
  const tangent = (k: number) => {
    if (k === 0) return slope(0);
    if (k === last) return slope(last - 1);
    const [a, b] = [slope(k - 1), slope(k)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const [x0, y0] = table[i];
  const [x1, y1] = table[i + 1];
  const h = x1 - x0;
  const t = (at - x0) / h;
  const u = 1 - t;
  return (
    y0 * (1 + 2 * t) * u * u +
    tangent(i) * h * t * u * u +
    y1 * t * t * (3 - 2 * t) -
    tangent(i + 1) * h * t * t * u
  );
}

/** A soft bump: 1 at the centre, fading over `width`. */
export const bump = (distance: number, width: number) =>
  Math.exp(-((distance / width) ** 2) / 2);

/** 0 at `from`, 1 at `to`, smooth in between. `to` may be the lower one. */
export const ramp = (value: number, from: number, to: number) =>
  from < to
    ? MathUtils.smoothstep(value, from, to)
    : 1 - MathUtils.smoothstep(value, to, from);

/** Keeps the sign: for the rounded-box outlines of a body. */
export const signedPower = (value: number, power: number) =>
  Math.sign(value) * Math.abs(value) ** power;

type SheetOptions = {
  /** The last column joins the first: a tube. */
  closed?: boolean;
  color?: (point: Point) => Color;
};

/** A surface through rows × columns points. `row` and `column` go 0..1. */
export function sheet(
  rows: number,
  columns: number,
  at: (row: number, column: number) => Point,
  { closed = false, color }: SheetOptions = {},
) {
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const stride = closed ? columns : columns + 1;
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c < stride; c++) {
      const point = at(r / rows, c / columns);
      positions.push(...point);
      if (color) colors.push(...color(point).toArray());
      if (r === rows || c === columns) continue;
      const a = r * stride + c;
      const b = r * stride + ((c + 1) % stride);
      index.push(a, b, a + stride, a + stride, b, b + stride);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  if (color)
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

type LimbOptions = {
  /** Depth as a share of the width. */
  flat?: number;
  wrinkle?: (along: number, angle: number) => number;
  rows?: number;
  columns?: number;
};

/** The surface of a tube along a path, with rounded ends. */
function tube(
  path: Point[],
  radius: Table,
  { flat = 1, wrinkle = () => 0, rows = 56 }: LimbOptions,
) {
  const curve = new CatmullRomCurve3(
    path.map((point) => new Vector3(...point)),
    false,
    "centripetal",
  );
  const rings = Array.from({ length: rows + 1 }, (_, index) => {
    const along = index / rows;
    const tangent = curve.getTangentAt(along);
    const side = new Vector3(0, 0, 1).cross(tangent).normalize();
    const front = new Vector3().crossVectors(tangent, side);
    // The outermost rings close the ends.
    const end = Math.min(index, rows - index);
    const cap = end < 3 ? Math.sqrt(1 - (1 - end / 3) ** 2) : 1;
    return {
      centre: curve.getPointAt(along),
      side,
      front,
      cap,
      r: read(radius, along),
    };
  });
  return (row: number, column: number): Point => {
    const { centre, side, front, cap, r } = rings[Math.round(row * rows)];
    const angle = column * Math.PI * 2;
    const size = (r + wrinkle(row, angle)) * cap;
    const a = Math.cos(angle) * size;
    const b = Math.sin(angle) * size * flat;
    return [
      centre.x + side.x * a + front.x * b,
      centre.y + side.y * a + front.y * b,
      centre.z + side.z * a + front.z * b,
    ];
  };
}

/** A tube along a path, as thick as `radius` says. */
export function limb(path: Point[], radius: Table, options: LimbOptions = {}) {
  const { rows = 56, columns = 28 } = options;
  return sheet(rows, columns, tube(path, radius, options), { closed: true });
}

/** Moves a limb to a new path. Give it the radius and options it was made with. */
export function bendLimb(
  geometry: BufferGeometry,
  path: Point[],
  radius: Table,
  options: LimbOptions = {},
) {
  const { rows = 56, columns = 28 } = options;
  const at = tube(path, radius, options);
  const { position } = geometry.attributes;
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c < columns; c++)
      position.setXYZ(r * columns + c, ...at(r / rows, c / columns));
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}
