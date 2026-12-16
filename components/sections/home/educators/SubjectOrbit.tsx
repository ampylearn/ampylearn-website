"use client";

import "./orbit.css";

import { Atom, Dna, FlaskConical, Sigma, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

import { useInViewport } from "@/hooks/useInViewport";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const ICONS: Record<string, LucideIcon> = {
  Physics: Atom,
  Chemistry: FlaskConical,
  Mathematics: Sigma,
  Biology: Dna,
};

const TAP_PAUSE_MS = 3000;

/**
 * Subjects circling the "Ed." badge, in CSS 3D (see orbit.css). Decorative: the
 * text beside it names every subject.
 */
export function SubjectOrbit({ subjects }: { subjects: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInViewport(ref);
  const reduced = useReducedMotion();
  const [tapped, setTapped] = useState<string | null>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onTap = (event: PointerEvent, subject: string) => {
    if (event.pointerType === "mouse") return; // a mouse hovers instead
    window.clearTimeout(timer.current);
    setTapped(subject);
    timer.current = window.setTimeout(() => setTapped(null), TAP_PAUSE_MS);
  };

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="orbit select-none"
      data-paused={!inView || tapped !== null}
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          ...(!reduced && { scale: [0.85, 1] }),
          transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="orbit-stage">
        <div className="orbit-glow" />
        <div className="orbit-path orbit-path-outer" />
        <div className="orbit-path" />

        <div className="orbit-badge">
          <div className="orbit-disc font-display">Ed.</div>
        </div>

        <div className="orbit-plane">
          <div className="orbit-spin">
            {subjects.map((subject, index) => {
              const Icon = ICONS[subject];
              return (
                <div
                  key={subject}
                  className="orbit-arm"
                  style={
                    {
                      "--angle": `${(index * 360) / subjects.length + 45}deg`,
                      // Corner used by the static layout: 2 columns × 2 rows.
                      "--sx": index % 2 ? 1 : -1,
                      "--sy": index < 2 ? -1 : 1,
                    } as CSSProperties
                  }
                >
                  <div className="orbit-unspin">
                    <div className="orbit-face">
                      <div
                        className="orbit-chip"
                        data-active={tapped === subject}
                        onPointerDown={(event) => onTap(event, subject)}
                      >
                        {Icon && <Icon />}
                        {subject}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
