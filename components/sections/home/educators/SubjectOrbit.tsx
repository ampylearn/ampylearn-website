"use client";

import "./orbit.css";

import * as m from "motion/react-m";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

import { Logo } from "@/components/brand/Logo";
import { useInViewport } from "@/hooks/useInViewport";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { SubjectIcon } from "./SubjectIcon";

const TAP_PAUSE_MS = 3000;

/**
 * Subjects circling the AmpyLearn emblem, in CSS 3D (see orbit.css). Pointing at
 * one, or tapping it, swaps its name for its icon. Decorative: the text beside it names
 * every subject.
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
    <m.div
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
          <div className="orbit-disc">
            <Logo
              variant="emblem"
              sizes="(min-width: 80rem) 120px, (min-width: 48rem) 108px, 78px"
              className="w-[72%] tablet:w-[72%]"
            />
          </div>
        </div>

        <div className="orbit-plane">
          <div className="orbit-spin">
            {subjects.map((subject, index) => {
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
                        <SubjectIcon subject={subject} />
                        <span className="subject-name">{subject}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </m.div>
  );
}
