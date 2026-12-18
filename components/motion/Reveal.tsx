"use client";

import { type Variants } from "motion/react";
import * as m from "motion/react-m";

import { useRevealTravel } from "./useRevealTravel";

const TAGS = {
  div: m.div,
  section: m.section,
  article: m.article,
  header: m.header,
  ul: m.ul,
  li: m.li,
  p: m.p,
  span: m.span,
  h2: m.h2,
  h3: m.h3,
  figure: m.figure,
};

type RevealProps = {
  as?: keyof typeof TAGS;
  /** "load" is for the hero: plays at page load, after the preloader. */
  trigger?: "inView" | "load";
  /** Seconds. */
  delay?: number;
  /** Travel in px on tablet and up. Mobile travels two thirds of it. */
  y?: number;
  /** Starts at this scale. In view only. */
  scale?: number;
  /** How much must be visible first. Lower it for blocks taller than the screen. */
  amount?: number;
  id?: string;
  className?: string;
  children: React.ReactNode;
};

/** Fade and rise, once: when scrolled into view, or at page load. */
export function Reveal({ trigger = "inView", ...props }: RevealProps) {
  return trigger === "load" ? (
    <LoadReveal {...props} />
  ) : (
    <InViewReveal {...props} />
  );
}

/** CSS only (see globals.css), so it works before and without JavaScript. */
function LoadReveal({
  as: Tag = "div",
  delay = 0,
  id,
  className,
  children,
}: RevealProps) {
  return (
    <Tag
      id={id}
      className={className}
      data-reveal="load"
      style={{ "--reveal-delay": `${delay}s` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}

function InViewReveal({
  as = "div",
  delay = 0,
  y = 24,
  scale = 1,
  amount = 0.25,
  ...props
}: Omit<RevealProps, "trigger">) {
  const travel = useRevealTravel(y);
  // Every tag takes the same props here; one type keeps TypeScript happy.
  const Tag = TAGS[as] as typeof m.div;

  const variants: Variants = {
    hidden: { opacity: 0, ...(scale !== 1 && { scale }) },
    show: {
      opacity: 1,
      ...(scale !== 1 && { scale: 1 }),
      // Keyframes resolve when it plays, so the right device value is used.
      ...(travel !== 0 && { y: [travel, 0] }),
      transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <Tag
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      {...props}
    />
  );
}
