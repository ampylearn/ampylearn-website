"use client";

import { motion } from "motion/react";
import { useImperativeHandle, useState, type Ref } from "react";

import { STAR_4, STAR_8 } from "@/components/brand/motifs/paths";

export type GoldSparkleHandle = {
  /** From the centre of the parent, or from x/y in px relative to it. */
  burst: (origin?: { x: number; y: number }) => void;
};

type Star = {
  id: number;
  path: string;
  size: number;
  x: number;
  y: number;
  rotate: number;
  left: string;
  top: string;
};

let nextId = 0;

const random = (min: number, max: number) => min + Math.random() * (max - min);

function createStars(origin?: { x: number; y: number }) {
  const count = Math.round(random(6, 10));

  return Array.from({ length: count }, (_, index): Star => {
    const angle = ((index + random(-0.3, 0.3)) / count) * Math.PI * 2;
    const distance = random(44, 88);
    return {
      id: nextId++,
      path: index % 2 === 0 ? STAR_4 : STAR_8,
      size: random(10, 18),
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      rotate: random(-90, 90),
      left: origin ? `${origin.x}px` : "50%",
      top: origin ? `${origin.y}px` : "50%",
    };
  });
}

/**
 * Put it inside a `relative` parent and call `ref.current?.burst()`.
 * With reduced motion the stars only fade.
 */
export function GoldSparkle({ ref }: { ref: Ref<GoldSparkleHandle> }) {
  const [stars, setStars] = useState<Star[]>([]);

  useImperativeHandle(
    ref,
    () => ({
      burst: (origin) => {
        const created = createStars(origin);
        setStars((current) => [...current, ...created]);
      },
    }),
    [],
  );

  const remove = (id: number) =>
    setStars((current) => current.filter((star) => star.id !== id));

  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {stars.map((star) => (
        <motion.svg
          key={star.id}
          viewBox="0 0 100 100"
          className="absolute max-w-none fill-ampy-gold"
          style={{
            width: star.size,
            height: star.size,
            left: star.left,
            top: star.top,
            marginLeft: -star.size / 2,
            marginTop: -star.size / 2,
          }}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.3, rotate: 0 }}
          animate={{
            opacity: [1, 1, 0],
            x: star.x,
            y: star.y,
            scale: 1,
            rotate: star.rotate,
          }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          onAnimationComplete={() => remove(star.id)}
        >
          <path d={star.path} />
        </motion.svg>
      ))}
    </span>
  );
}
