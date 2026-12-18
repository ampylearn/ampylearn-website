import { MotionPathPlugin } from "gsap/MotionPathPlugin";

import { gsap } from "@/lib/gsap";

import { EMBLEM, WORDMARK } from "./anchors";
import {
  arcPath,
  counterTransform,
  flipTransform,
  morphTransform,
  pointIn,
  smoothPath,
  type Box,
} from "./transforms";

// Only the loader moves along a path.
gsap.registerPlugin(MotionPathPlugin);

export type LoaderMode = "full" | "reduced";

/** Finds the loader's parts. The markup is in PreloaderShell.tsx. */
function parts(root: HTMLElement) {
  const get = (name: string) =>
    root.querySelector<HTMLElement>(`[data-pl="${name}"]`)!;
  const emblem = get("emblem");
  const word = get("word");

  return {
    bg: get("bg"),
    stage: get("stage"),
    aura: get("aura"),
    emblem,
    emblemImg: emblem.querySelector("img")!,
    emblemShine: get("emblem-shine"),
    stepLight: get("step-light"),
    emblemGlow: get("emblem-glow"),
    flare: get("flare"),
    fly: get("fly"),
    word,
    wordImg: word.querySelector("img")!,
    wordShine: get("word-shine"),
    wordGlow: get("word-glow"),
    trail: get("trail"),
    spark: get("spark"),
    journey: get("journey"),
    skip: get("skip"),
  };
}

type Parts = ReturnType<typeof parts>;

/** Where a logo rests on screen, ignoring any transform on it. */
function restingBox({ stage }: Parts, logo: HTMLElement): Box {
  const area = stage.getBoundingClientRect();
  const { width: w, height: h } = getComputedStyle(logo);
  const [width, height] = [parseFloat(w), parseFloat(h)];
  return {
    x: area.left + (area.width - width) / 2,
    y: area.top + (area.height - height) / 2,
    width,
    height,
  };
}

/** The wordmark flies onto the header logo while the white fades away. */
function addHandoff(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  p: Parts,
  at: number,
  duration: number,
) {
  const flip = () => {
    const header = document.querySelector("[data-header-logo] img");
    const from = restingBox(p, p.fly);
    const to = header?.getBoundingClientRect();
    return to?.width ? flipTransform(from, to) : { x: 0, y: 0, scale: 1 };
  };

  tl.addLabel("handoff", at)
    .set(root, { pointerEvents: "none" }, at)
    .to(p.skip, { autoAlpha: 0, duration: 0.15 }, at)
    .to(
      p.fly,
      {
        x: () => flip().x,
        y: () => flip().y,
        scale: () => flip().scale,
        duration,
        ease: "power3.inOut",
      },
      at,
    )
    .to(p.bg, { opacity: 0, duration, ease: "power1.inOut" }, at);
}

function addSweep(
  tl: gsap.core.Timeline,
  shine: HTMLElement,
  at: number,
  duration: number,
  opacity: number,
) {
  tl.set(shine, { opacity }, at)
    .fromTo(
      shine.querySelector("[data-band]"),
      { xPercent: -160, rotation: 18 },
      { xPercent: 420, rotation: 18, duration, ease: "power1.inOut" },
      at,
    )
    .set(shine, { opacity: 0 }, at + duration);
}

/** Two-part bloom: grows past its size, settles and fades. */
function addGlow(
  tl: gsap.core.Timeline,
  glow: HTMLElement,
  at: number,
  duration: number,
) {
  const half = duration / 2;
  tl.fromTo(
    glow,
    { scale: 0, opacity: 0 },
    { scale: 1.3, opacity: 0.7, duration: half, ease: "power2.out" },
    at,
  ).to(
    glow,
    { scale: 1, opacity: 0, duration: half, ease: "power2.in" },
    at + half,
  );
}

type Options = { mode: LoaderMode; blur: boolean; trail: boolean };

export function buildTimeline(
  root: HTMLElement,
  { mode, blur, trail }: Options,
) {
  const p = parts(root);
  const tl = gsap.timeline({ paused: true });

  if (mode === "reduced") {
    return tl
      .set(p.wordImg, { "--mask": "none" }, 0)
      .to(p.wordImg, { opacity: 1, duration: 0.3, ease: "none" }, 0)
      .to(root, { opacity: 0, duration: 0.3, ease: "none" }, 4.7);
  }

  /* 0.00 Canvas */
  tl.to(p.aura, { opacity: 1, duration: 0.15, ease: "none" }, 0).to(
    p.skip,
    { autoAlpha: 1, duration: 0.2 },
    0.8,
  );

  /* 0.15 Climb reveal */
  tl.fromTo(
    p.emblemImg,
    { opacity: 0, scale: 0.94, ...(blur && { filter: "blur(6px)" }) },
    {
      opacity: 1,
      scale: 1,
      ...(blur && { filter: "blur(0px)" }),
      duration: 0.9,
      ease: "power2.out",
    },
    0.15,
  )
    .fromTo(
      p.emblemImg,
      { "--mask-x": "100%", "--mask-y": "0%" },
      {
        "--mask-x": "0%",
        "--mask-y": "100%",
        duration: 0.9,
        ease: "power1.inOut",
      },
      0.15,
    )
    .set(p.emblemImg, { "--mask": "none", filter: "none" }, 1.05);

  /* 0.70 Step light */
  tl.set(p.stepLight, { opacity: 0.35 }, 0.7)
    .fromTo(
      p.stepLight.querySelector("[data-band]"),
      { top: "88%" },
      { top: "32%", duration: 0.4, ease: "none" },
      0.7,
    )
    .set(p.stepLight, { opacity: 0 }, 1.1);

  /* 1.05 Star ignition, 1.10 shine */
  addGlow(tl, p.emblemGlow, 1.05, 0.4);
  tl.fromTo(
    p.flare,
    { rotation: 0, scale: 0.6, opacity: 0 },
    { rotation: 22.5, scale: 1, opacity: 0.9, duration: 0.2, ease: "none" },
    1.05,
  ).to(
    p.flare,
    { rotation: 45, opacity: 0, duration: 0.2, ease: "none" },
    1.25,
  );
  addSweep(tl, p.emblemShine, 1.1, 0.4, 0.25);
  tl.to(p.aura, { opacity: 0, duration: 0.3, ease: "none" }, 1.15);

  /* 1.45 Breath: the emblem alone */

  /* 1.65 Morph: both logos share one move, so the climber's head is locked. */
  const MORPH = 1.65;
  const LENGTH = 0.9;
  const morph = () =>
    morphTransform(
      restingBox(p, p.emblem),
      EMBLEM.head,
      restingBox(p, p.word),
      WORDMARK.head,
    );
  const counter = () => counterTransform(morph());
  const origin = ({ head }: { head: { x: number; y: number } }) =>
    `${head.x * 100}% ${head.y * 100}%`;
  const move = { duration: LENGTH, ease: "power3.inOut" };

  tl.addLabel("morph", MORPH)
    .set(p.emblem, { transformOrigin: origin(EMBLEM) }, 0)
    .set(p.word, { transformOrigin: origin(WORDMARK) }, 0)
    .fromTo(
      p.emblem,
      { x: 0, y: 0, scale: 1 },
      {
        x: () => morph().x,
        y: () => morph().y,
        scale: () => morph().scale,
        ...move,
      },
      MORPH,
    )
    .fromTo(
      p.word,
      {
        x: () => counter().x,
        y: () => counter().y,
        scale: () => counter().scale,
      },
      { x: 0, y: 0, scale: 1, ...move },
      MORPH,
    )
    .fromTo(
      p.wordImg,
      { "--reveal": "-8%", opacity: 0 },
      { "--reveal": "115%", opacity: 1, duration: LENGTH * 0.5, ease: "none" },
      MORPH + LENGTH * 0.35,
    )
    .fromTo(
      p.emblemImg,
      { opacity: 1, ...(blur && { filter: "blur(0px)" }) },
      {
        opacity: 0,
        ...(blur && { filter: "blur(4px)" }),
        duration: LENGTH * 0.4,
        ease: "none",
        immediateRender: false,
      },
      MORPH + LENGTH * 0.4,
    )
    .set(p.emblem, { visibility: "hidden" }, MORPH + LENGTH)
    .set(p.wordImg, { "--mask": "none" }, MORPH + LENGTH);

  // A spark of light travels from one star to the other.
  tl.set(p.journey, { opacity: 1 }, MORPH)
    .to(
      p.journey,
      {
        motionPath: (() => ({
          path: arcPath(
            pointIn(restingBox(p, p.emblem), EMBLEM.star),
            pointIn(restingBox(p, p.word), WORDMARK.star),
          ),
        })) as unknown as string,
        duration: LENGTH,
        ease: "power2.inOut",
      },
      MORPH,
    )
    .set(p.journey, { opacity: 0 }, MORPH + LENGTH);

  /* 2.55 The wordmark comes alive */
  const ALIVE = MORPH + LENGTH;
  const RUN = 0.3;
  tl.set(p.spark, { opacity: 1 }, ALIVE)
    .to(
      p.spark,
      {
        motionPath: (() => {
          const { width, height } = restingBox(p, p.word);
          return { path: smoothPath(WORDMARK.swooshPath, width, height) };
        }) as unknown as string,
        duration: RUN,
        ease: "power1.inOut",
      },
      ALIVE,
    )
    .set(p.spark, { opacity: 0 }, ALIVE + RUN);

  if (trail) {
    // A 22%-long dash whose front end keeps pace with the dot.
    tl.set(p.trail, { opacity: 0.9 }, ALIVE)
      .fromTo(
        p.trail.querySelector("path"),
        { strokeDasharray: "22 200", strokeDashoffset: 22 },
        { strokeDashoffset: -78, duration: RUN, ease: "power1.inOut" },
        ALIVE,
      )
      .to(p.trail, { opacity: 0, duration: 0.15 }, ALIVE + RUN);
  }
  addGlow(tl, p.wordGlow, ALIVE + RUN - 0.05, 0.25);
  addSweep(tl, p.wordShine, ALIVE, 0.5, 0.35);

  /* 3.05 Hold, 3.20 handoff */
  tl.addLabel("hold", 3.06);
  addHandoff(tl, root, p, 3.2, 0.6);
  return tl;
}

/** Skip: the clean wordmark at rest, straight into a quick handoff. */
export function buildSkip(root: HTMLElement) {
  const p = parts(root);
  const overlays = [
    p.aura,
    p.emblemShine,
    p.stepLight,
    p.emblemGlow,
    p.flare,
    p.wordShine,
    p.wordGlow,
    p.trail,
    p.spark,
    p.journey,
    p.emblem,
  ];
  gsap.set(overlays, { opacity: 0 });
  gsap.set(p.word, { x: 0, y: 0, scale: 1 });
  gsap.set(p.wordImg, { "--mask": "none", opacity: 1 });

  const tl = gsap.timeline();
  addHandoff(tl, root, p, 0, 0.4);
  return tl;
}
