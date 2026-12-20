"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { CanvasBoundary } from "@/components/three/CanvasBoundary";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useEngaged } from "@/hooks/useEngaged";
import { useInViewport } from "@/hooks/useInViewport";
import { useOnPageHide } from "@/hooks/useOnPageHide";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
// New files get new URLs.
import folded from "@/public/home/mentor-folded.webp";
import pointed from "@/public/home/mentor-pointing.webp";

const WelcomeCanvas = dynamic(
  () => import("@/components/three/WelcomeCanvas"),
  { ssr: false },
);

/** He stands with folded arms this long before he points. */
const FOLDED_MS = 1400;
/** The same while the 3D scene is still on its way: the button must come. */
const LOADING_MS = 4000;

type WelcomeSceneProps = {
  /** What the mentor says. */
  greeting: string;
  /** The button he points at. */
  children: ReactNode;
};

/**
 * Scrolled into view, the 3D mentor stands with folded arms, then points down
 * and the button appears. It plays again on every return. Low-end devices get
 * two still images of it instead, and reduced motion gets the end result.
 */
export function WelcomeScene({ greeting, children }: WelcomeSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();
  const reduced = useReducedMotion();
  const near = useInViewport(ref, "400px 0px");
  const visible = useInViewport(ref);
  const centred = useInViewport(ref, "-38% 0px");
  const engaged = useEngaged();
  const loaderDone = useAppStore((state) => state.loaderDone);

  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [gestured, setGestured] = useState(false);

  if (loaderDone && engaged && near && !mounted) setMounted(true);
  // Frees the graphics memory: the still image is there on return.
  useOnPageHide(() => {
    setMounted(false);
    setReady(false);
  });

  if (centred && visible && loaderDone && !arrived) setArrived(true);
  if (!visible && arrived) {
    setArrived(false);
    setGestured(false);
  }

  const show3d = tier !== "low" && mounted && !failed;
  const live = show3d && ready;
  const settled = live || tier === "low" || failed;
  useEffect(() => {
    if (!arrived) return;
    const timer = setTimeout(
      () => setGestured(true),
      settled ? FOLDED_MS : LOADING_MS,
    );
    return () => clearTimeout(timer);
  }, [arrived, settled]);

  const pointing = gestured || reduced;

  return (
    <div
      ref={ref}
      data-open={arrived}
      data-live={live}
      data-pointing={pointing}
      className="welcome absolute inset-0"
    >
      <div className="absolute top-0 left-1/2 aspect-square h-full -translate-x-1/2">
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            live && "opacity-0",
          )}
        >
          {[folded, pointed].map((still) => (
            <Image
              key={still.src}
              src={still}
              alt=""
              fill
              sizes="(min-width: 90rem) 620px, (min-width: 64rem) 560px, 500px"
              className={cn(
                "object-contain transition-opacity duration-500",
                (still === pointed) !== pointing && "opacity-0",
              )}
            />
          ))}
        </div>
        {show3d && (
          <CanvasBoundary onError={() => setFailed(true)}>
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 transition-opacity duration-500",
                !ready && "opacity-0",
              )}
            >
              <WelcomeCanvas
                tier={tier}
                pointing={pointing}
                running={visible}
                onReady={() => setReady(true)}
                onLost={() => setFailed(true)}
              />
            </div>
          </CanvasBoundary>
        )}

        <p className="welcome-bubble pointer-events-none absolute top-[9%] right-[61%] w-max rounded-2xl bg-white px-3 py-2 text-center font-sans text-[12.5px] leading-tight font-bold text-ampy-navy shadow-lift max-tablet:max-w-[110px] tablet:px-4 tablet:py-2.5 tablet:text-base laptop:text-lg">
          {greeting}
        </p>
      </div>

      <div className="meet-cta absolute inset-x-4 bottom-5 flex justify-center tablet:bottom-7 short:bottom-3">
        {children}
      </div>
    </div>
  );
}
