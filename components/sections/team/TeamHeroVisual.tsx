"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { CanvasBoundary } from "@/components/three/CanvasBoundary";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useEngaged } from "@/hooks/useEngaged";
import { useInViewport } from "@/hooks/useInViewport";
import { useOnPageHide } from "@/hooks/useOnPageHide";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { whenNear } from "@/lib/whenNear";

import { ConstellationFallback } from "./ConstellationFallback";

const TeamHeroCanvas = dynamic(
  () => import("@/components/three/TeamHeroCanvas"),
  { ssr: false },
);

/**
 * The institutions as a constellation around the gold star: a band below the
 * text up to tablet, the right column from laptop. Decorative: the names are
 * already in the text.
 */
export function TeamHeroVisual({ names }: { names: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();
  const breakpoint = useBreakpoint();
  const inViewport = useInViewport(ref);
  // After the loader, so three.js never competes with it.
  const loaderDone = useAppStore((state) => state.loaderDone);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Not before the visitor engages: the still version looks the same, and
  // the first seconds stay free for the page (and for slow phones).
  const engaged = useEngaged();
  useEffect(() => {
    if (!loaderDone || !engaged || !ref.current) return;
    return whenNear(ref.current, () => setNear(true));
  }, [loaderDone, engaged]);

  // Frees the graphics memory: the still version is there on return.
  useOnPageHide(() => setNear(false));

  useGSAP(
    () => {
      const visual = ref.current;
      const section = visual?.closest("section");
      if (!visual || !section) return;
      const { setTeamHeroProgress } = useAppStore.getState();

      gsap.matchMedia().add(media, (context) => {
        const { laptopUp, reduce } = context.conditions as MediaConditions;
        if (reduce || !laptopUp) return;

        const range = { trigger: section, start: 0, end: "bottom top" };
        ScrollTrigger.create({
          ...range,
          onUpdate: ({ progress }) => setTeamHeroProgress(progress),
          onRefresh: ({ progress }) => setTeamHeroProgress(progress),
        });
        gsap
          .timeline({ scrollTrigger: { ...range, scrub: true } })
          .to(visual, { opacity: 0, ease: "none", duration: 0.5 }, 0.4)
          .set({}, {}, 1);

        return () => setTeamHeroProgress(0);
      });
    },
    { scope: ref },
  );

  const show3d = tier !== "low" && near && !failed;
  if (!show3d && ready) setReady(false);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none relative -mx-5 h-[300px] tablet:-mx-8 tablet:h-[380px] laptop:mx-0 laptop:mt-[max(0px,calc((600px-40vw)/2))] laptop:aspect-square laptop:h-auto laptop:w-full laptop:max-w-[640px] laptop:justify-self-end desktop:-mr-16 desktop:w-[calc(100%+4rem)] desktop:max-w-none"
    >
      <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(8_212_212/0.1),transparent)] laptop:-inset-[15%]" />
      <div
        className={cn(
          "absolute inset-0 transition-[opacity,visibility] duration-700",
          ready && "invisible opacity-0",
        )}
      >
        <div
          data-reveal="load"
          // Fully hidden at first, so the headline stays the LCP.
          className="absolute inset-0 [--reveal-opacity:0]"
        >
          <ConstellationFallback
            names={names}
            lines={tier === "low" || failed}
          />
        </div>
      </div>
      {show3d && (
        <CanvasBoundary onError={() => setFailed(true)}>
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              !ready && "opacity-0",
            )}
          >
            <TeamHeroCanvas
              names={names}
              tier={tier}
              breakpoint={breakpoint}
              // Until it is ready it needs frames, even just off screen.
              running={inViewport || !ready}
              onReady={() => setReady(true)}
              onLost={() => setFailed(true)}
            />
          </div>
        </CanvasBoundary>
      )}
    </div>
  );
}
