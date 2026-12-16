// npm run test:preloader
import assert from "node:assert/strict";
import { test } from "node:test";

import { EMBLEM, WORDMARK } from "./anchors";
import {
  arcPath,
  counterTransform,
  flipTransform,
  morphTransform,
  pointIn,
  smoothPath,
  type Box,
  type Transform,
} from "./transforms";

const emblem: Box = { x: 500, y: 200, width: 300, height: 300 };
const wordmark: Box = {
  x: 350,
  y: 250,
  width: 600,
  height: 600 / WORDMARK.aspect,
};

const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 0.001, `${a} is not ${b}`);

test("the heads stay locked, in place and size, through the whole morph", () => {
  const there = morphTransform(emblem, EMBLEM.head, wordmark, WORDMARK.head);
  const back = counterTransform(there);
  const emblemHead = pointIn(emblem, EMBLEM.head);
  const wordmarkHead = pointIn(wordmark, WORDMARK.head);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  for (const t of [0, 0.1, 0.35, 0.5, 0.85, 1]) {
    near(emblemHead.x + there.x * t, wordmarkHead.x + mix(back.x, 0, t));
    near(emblemHead.y + there.y * t, wordmarkHead.y + mix(back.y, 0, t));
    near(
      EMBLEM.head.d * emblem.height * mix(1, there.scale, t),
      WORDMARK.head.d * wordmark.height * mix(back.scale, 1, t),
    );
  }
});

test("the handoff lands exactly on the header logo", () => {
  const header: Box = {
    x: 64,
    y: 21,
    width: 126,
    height: 126 / WORDMARK.aspect,
  };
  const { x, y, scale }: Transform = flipTransform(wordmark, header);

  near(
    wordmark.x + wordmark.width / 2 + x - (wordmark.width * scale) / 2,
    header.x,
  );
  near(
    wordmark.y + wordmark.height / 2 + y - (wordmark.height * scale) / 2,
    header.y,
  );
  near(wordmark.width * scale, header.width);
});

test("paths start and end on their points", () => {
  const path = smoothPath(
    [
      [0, 0],
      [0.5, 0.2],
      [1, 1],
    ],
    100,
    50,
  );
  assert.ok(path.startsWith("M0 0C") && path.endsWith(" 100 50"));
  assert.match(arcPath({ x: 1, y: 2 }, { x: 3, y: 4 }), /^M1 2Q.* 3 4$/);
});
