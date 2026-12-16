"use client";

import { motion, type Variants } from "motion/react";

import { useRevealTravel } from "./useRevealTravel";

const PARENTS = { div: motion.div, ul: motion.ul, ol: motion.ol };
const ITEMS = { div: motion.div, li: motion.li, article: motion.article };

type StaggerProps = {
  as?: keyof typeof PARENTS;
  /** Seconds between children. */
  gap?: number;
  delay?: number;
  /** How much must be visible first. Low by default: grids are tall on mobile. */
  amount?: number;
  className?: string;
  children: React.ReactNode;
};

/** Reveals its <StaggerItem> children one after another. */
export function Stagger({
  as = "div",
  gap = 0.08,
  delay = 0,
  amount = 0.1,
  ...props
}: StaggerProps) {
  const Tag = PARENTS[as] as typeof motion.div;
  const variants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: gap, delayChildren: delay } },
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

type StaggerItemProps = {
  as?: keyof typeof ITEMS;
  y?: number;
  className?: string;
  children: React.ReactNode;
};

export function StaggerItem({
  as = "div",
  y = 24,
  ...props
}: StaggerItemProps) {
  const travel = useRevealTravel(y);
  const Tag = ITEMS[as] as typeof motion.div;
  const variants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      ...(travel !== 0 && { y: [travel, 0] }),
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return <Tag variants={variants} {...props} />;
}
