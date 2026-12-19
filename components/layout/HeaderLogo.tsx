"use client";

import {
  useMotionTemplate,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useEffect, useState, type PointerEvent, type ReactNode } from "react";

import { Logo, logoSources } from "@/components/brand/Logo";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { EMBLEM, WORDMARK } from "./preloader/anchors";

/** The logo settles to its smaller size over this much scrolling. */
const SETTLE_PX = 160;
const SETTLED_SCALE = 0.84;
/** A band of light crosses the logo once per this much scrolling. */
const SWEEP_PX = 900;
/** Where the band reaches the star, as a fraction of one sweep. */
const AT_STAR = 0.5;
const MAX_TILT = 12;

const MORPH = { stiffness: 110, damping: 20, mass: 0.9 };
const FOLLOW = { stiffness: 180, damping: 20, mass: 0.6 };

/*
 * The morph. Lengths are in wordmark heights. Both logos show the same climber,
 * so his head is the fixed point: they share one move that keeps it aligned.
 */
const EMBLEM_SIZE = 1.14;
const EMBLEM_TOP = (1 - EMBLEM_SIZE) / 2;
const wordHead = {
  x: WORDMARK.head.x * WORDMARK.aspect,
  y: WORDMARK.head.y,
};
const emblemHead = {
  x: EMBLEM.head.x * EMBLEM_SIZE,
  y: EMBLEM_TOP + EMBLEM.head.y * EMBLEM_SIZE,
};
const shift = { x: emblemHead.x - wordHead.x, y: emblemHead.y - wordHead.y };
/** How much smaller the climber is in the emblem. */
const shrink = (EMBLEM.head.d * EMBLEM_SIZE) / WORDMARK.head.d;

const percent = (value: number) => `${value * 100}%`;
const origin = ({ x, y }: { x: number; y: number }) =>
  `${percent(x)} ${percent(y)}`;

type HeaderLogoProps = {
  scrollY: MotionValue<number>;
  /** Scrolling down: show the emblem instead of the full name. */
  compact: boolean;
};

/**
 * The header's logo. Scrolling down folds the wordmark into the emblem;
 * scrolling up, pointing at it or focusing it opens it again. It leans towards
 * the mouse, which carries a light. Only light is laid over the artwork, which
 * itself is never redrawn.
 *
 * Motion, not GSAP: the layout is on every page, and not all of them load GSAP.
 */
export function HeaderLogo({ scrollY, compact }: HeaderLogoProps) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const folded = compact && !hovered && !focused && !reduced;

  /** 0 = wordmark, 1 = emblem. A spring, so it can turn back halfway. */
  const morph = useSpring(0, MORPH);
  const glow = useSpring(0, FOLLOW);
  const pointerX = useSpring(0.5, FOLLOW);
  const pointerY = useSpring(0.5, FOLLOW);

  useEffect(() => morph.set(folded ? 1 : 0), [morph, folded]);
  useEffect(
    () => glow.set(hovered && !reduced ? 1 : 0),
    [glow, hovered, reduced],
  );

  const settle = useTransform(scrollY, [0, SETTLE_PX], [1, SETTLED_SCALE]);
  const rotateX = useTransform(pointerY, [0, 1], [MAX_TILT, -MAX_TILT]);
  const rotateY = useTransform(pointerX, [0, 1], [-MAX_TILT, MAX_TILT]);

  /* The wordmark closes into the climber's head… */
  const wordX = useTransform(morph, (t) =>
    percent((t * shift.x) / WORDMARK.aspect),
  );
  const wordY = useTransform(morph, (t) => percent(t * shift.y));
  const wordScale = useTransform(morph, (t) => 1 + t * (shrink - 1));
  const radius = useTransform(morph, [0.02, 0.8], [115, -12]);
  const circle = useMotionTemplate`radial-gradient(circle at ${origin(WORDMARK.head)}, #000 ${radius}%, transparent calc(${radius}% + 12%))`;
  const wordMask = useTransform(() =>
    morph.get() < 0.02 ? "none" : circle.get(),
  );

  /* …as the emblem opens from it. */
  const emblemX = useTransform(morph, (t) =>
    percent(((t - 1) * shift.x) / EMBLEM_SIZE),
  );
  const emblemY = useTransform(morph, (t) =>
    percent(((t - 1) * shift.y) / EMBLEM_SIZE),
  );
  const emblemScale = useTransform(
    morph,
    (t) => (1 + t * (shrink - 1)) / shrink,
  );
  const emblemOpacity = useTransform(morph, [0.3, 0.75], [0, 1]);

  /* Light: a band on scroll, a spot under the mouse, a flare on the star. */
  const sweep = useTransform(
    scrollY,
    (y) => (Math.max(y, 0) % SWEEP_PX) / SWEEP_PX,
  );
  // In % of the band's own width, which is 30% of the logo's.
  const bandX = useTransform(sweep, [0, 1], ["-130%", "460%"]);
  // Only while the page moves: at rest the logo shows its own colours.
  const moving = useSpring(
    useTransform(useVelocity(scrollY), [-500, 0, 500], [1, 0, 1]),
    FOLLOW,
  );
  const spotX = useTransform(pointerX, percent);
  const spotY = useTransform(pointerY, percent);
  const spot = useMotionTemplate`radial-gradient(circle at ${spotX} ${spotY}, rgb(255 255 255 / 0.4), transparent 28%)`;
  const light = { bandX, moving, spot, glow };

  // It travels from one logo's star to the other's, on a small arc.
  const flare = useTransform(() => {
    const t = Math.min(Math.max(morph.get(), 0), 1);
    const passing = moving.get() * (1 - Math.abs(sweep.get() - AT_STAR) / 0.18);
    return Math.min(
      1,
      Math.max(0, passing, glow.get(), Math.sin(t * Math.PI) * 1.2),
    );
  });
  const turn = useTransform(
    () => morph.get() * 180 + (sweep.get() - AT_STAR) * 120 + glow.get() * 90,
  );
  const starX = useTransform(morph, (t) => {
    const from = WORDMARK.star.x * WORDMARK.aspect;
    const to = EMBLEM.star.x * EMBLEM_SIZE;
    return percent((from + (to - from) * t) / WORDMARK.aspect);
  });
  const starY = useTransform(morph, (t) => {
    const from = WORDMARK.star.y;
    const to = EMBLEM_TOP + EMBLEM.star.y * EMBLEM_SIZE;
    const arc = Math.sin(Math.min(Math.max(t, 0), 1) * Math.PI) * 0.12;
    return percent(from + (to - from) * t - arc);
  });

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || reduced) return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width);
    pointerY.set((event.clientY - box.top) / box.height);
  };
  const onPointerLeave = () => {
    setHovered(false);
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <Link
      href="/"
      className="flex min-h-11 shrink-0 items-center rounded-sm"
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
    >
      <span data-header-logo className="block">
        <m.span
          className="relative block origin-left"
          style={{ scale: reduced ? 1 : settle }}
        >
          <m.span
            className="relative isolate block"
            style={
              reduced
                ? undefined
                : { rotateX, rotateY, transformPerspective: 500 }
            }
            whileTap={reduced ? undefined : { scale: 0.95 }}
          >
            <m.span
              className="relative block"
              style={{
                x: wordX,
                y: wordY,
                scale: wordScale,
                transformOrigin: origin(WORDMARK.head),
                maskImage: wordMask,
                WebkitMaskImage: wordMask,
              }}
            >
              <Logo
                priority
                sizes="(min-width: 90rem) 186px, (min-width: 64rem) 162px, (min-width: 48rem) 156px, 132px"
                className="h-[44px] w-auto tablet:h-[52px] tablet:w-auto laptop:h-[54px] laptop:w-auto desktop:h-[62px]"
              />
              {!reduced && <Light mask={logoSources.wordmark.src} {...light} />}
            </m.span>

            {!reduced && (
              <>
                <m.span
                  aria-hidden
                  className="pointer-events-none absolute left-0 aspect-square"
                  style={{
                    top: percent(EMBLEM_TOP),
                    height: percent(EMBLEM_SIZE),
                    x: emblemX,
                    y: emblemY,
                    scale: emblemScale,
                    opacity: emblemOpacity,
                    transformOrigin: origin(EMBLEM.head),
                  }}
                >
                  <Logo
                    variant="emblem"
                    priority
                    sizes="71px"
                    className="size-full tablet:w-full"
                  />
                  <Light mask={logoSources.emblem.src} {...light} />
                </m.span>

                <m.span
                  aria-hidden
                  className="pointer-events-none absolute size-0"
                  style={{ left: starX, top: starY }}
                >
                  <Flare opacity={flare} turn={turn} />
                </m.span>
              </>
            )}
          </m.span>
        </m.span>
      </span>
    </Link>
  );
}

type LightProps = {
  /** The logo's file: light falls on the artwork only. */
  mask: string;
  bandX: MotionValue<string>;
  moving: MotionValue<number>;
  spot: MotionValue<string>;
  glow: MotionValue<number>;
};

function Light({ mask, bandX, moving, spot, glow }: LightProps): ReactNode {
  const maskImage = `url(${mask})`;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
      style={{
        maskImage,
        WebkitMaskImage: maskImage,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
      }}
    >
      <m.span
        className="absolute inset-y-0 left-0 w-[30%] bg-linear-to-r from-transparent via-white/70 to-transparent"
        style={{ x: bandX, skewX: -18, opacity: moving }}
      />
      <m.span
        className="absolute inset-0"
        style={{ backgroundImage: spot, opacity: glow }}
      />
    </span>
  );
}

type FlareProps = { opacity: MotionValue<number>; turn: MotionValue<number> };

function Flare({ opacity, turn }: FlareProps) {
  return (
    <m.svg
      viewBox="-50 -50 100 100"
      className="absolute -top-4 -left-4 size-8"
      style={{ opacity, scale: opacity, rotate: turn }}
    >
      <path
        d="M0-50 5-5 50 0 5 5 0 50-5 5-50 0-5-5Z"
        className="fill-ampy-gold"
      />
    </m.svg>
  );
}
