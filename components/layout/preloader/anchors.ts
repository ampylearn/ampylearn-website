export type Point = { x: number; y: number };

/*
 * Measured on the original logo files, as fractions of their width and height.
 * head and star are fixed. staircaseRegion and swooshPath were tuned by eye
 * (?loader=debug).
 */
export const EMBLEM = {
  aspect: 1,
  head: { x: 0.4761, y: 0.2536, d: 0.0646 },
  star: { x: 0.7432, y: 0.1148 },
  /** Outline of the staircase, for the step light. */
  staircaseRegion: [
    [0.025, 0.862],
    [0.31, 0.5],
    [0.36, 0.443],
    [0.404, 0.443],
    [0.409, 0.473],
    [0.226, 0.678],
    [0.088, 0.862],
  ],
} as const;

export const WORDMARK = {
  aspect: 1600 / 533,
  head: { x: 0.1931, y: 0.2758, d: 0.0844 },
  star: { x: 0.5356, y: 0.182 },
  /** Centre of the arc from the climber's hand to the star. */
  swooshPath: [
    [0.234, 0.253],
    [0.2625, 0.211],
    [0.3, 0.164],
    [0.3375, 0.133],
    [0.381, 0.116],
    [0.4125, 0.1144],
    [0.45, 0.119],
    [0.4875, 0.135],
    [0.5156, 0.1576],
    [0.5356, 0.182],
  ],
} as const;
