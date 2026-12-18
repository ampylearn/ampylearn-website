"use client";

import { MoveHorizontal } from "lucide-react";
import { useTransform } from "motion/react";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";

import { CanvasBoundary } from "@/components/three/CanvasBoundary";
import { GoldSparkle } from "@/components/motion/GoldSparkle";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useEngaged } from "@/hooks/useEngaged";
import { useInViewport } from "@/hooks/useInViewport";
import { useOnPageHide } from "@/hooks/useOnPageHide";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import heroFallback from "@/public/hero/hero-fallback.webp"; // a new file gets a new URL

import { useHeroTouch } from "./useHeroTouch";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), {
  ssr: false,
});

/** The 3D scene over its still image. The still is all that low-end devices get. */
export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();
  const breakpoint = useBreakpoint();
  const inViewport = useInViewport(ref);
  // After the loader, so three.js never competes with it.
  const loaderDone = useAppStore((state) => state.loaderDone);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const { sparkle, turn, touched, handlers } = useHeroTouch(loaderDone);
  // The still image can only lean.
  const lean = useTransform(turn, [-1, 1], [-24, 24]);

  // Not before the visitor engages: the still image looks the same, and the
  // first seconds stay free for the page (and for slow phones).
  const engaged = useEngaged();
  if (loaderDone && engaged && inViewport && !mounted) setMounted(true);
  // Frees the graphics memory: the still image is there on return.
  useOnPageHide(() => {
    setMounted(false);
    setReady(false);
  });

  useGSAP(
    () => {
      const band = ref.current;
      const section = band?.closest("section");
      if (!band || !section) return;
      const { setHeroProgress } = useAppStore.getState();

      gsap.matchMedia().add(media, (context) => {
        const { laptopUp, reduce } = context.conditions as MediaConditions;
        if (reduce) return;

        if (!laptopUp) {
          gsap.to(band, {
            opacity: 0,
            scale: 0.94,
            ease: "power2.in",
            scrollTrigger: {
              trigger: band,
              start: 0,
              end: "bottom top",
              scrub: true,
            },
          });
          return;
        }

        ScrollTrigger.create({
          trigger: section,
          start: 0,
          end: "bottom top",
          onUpdate: ({ progress }) => setHeroProgress(progress),
          onRefresh: ({ progress }) => setHeroProgress(progress),
        });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: section,
              start: 0,
              end: "bottom top",
              scrub: true,
            },
          })
          .to(band, { opacity: 0, ease: "none", duration: 0.5 }, 0.45)
          .set({}, {}, 1);

        return () => setHeroProgress(0);
      });
    },
    { scope: ref },
  );

  const show3d = tier !== "low" && mounted && !failed;

  return (
    <div
      ref={ref}
      {...handlers}
      className="relative mx-4 mt-2 h-[clamp(230px,34svh,320px)] shrink-0 touch-pan-y select-none max-laptop:order-first max-laptop:cursor-grab max-laptop:overflow-clip max-laptop:rounded-[28px] max-laptop:border max-laptop:border-border-soft max-laptop:bg-linear-to-b max-laptop:from-surface max-laptop:to-white max-laptop:shadow-soft max-laptop:active:cursor-grabbing tablet:mx-8 tablet:h-[clamp(320px,38svh,460px)] laptop:absolute laptop:inset-y-0 laptop:right-0 laptop:m-0 laptop:h-auto laptop:w-[46%] desktop:w-1/2 short:h-[240px]"
    >
      <div
        aria-hidden
        role="presentation"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgb(8_212_212/0.12),transparent_60%)] laptop:-left-1/4" />
        <m.div
          style={{ rotateY: lean, transformPerspective: 900 }}
          className={cn(
            "absolute inset-3 transition-opacity duration-700 laptop:inset-0",
            show3d && ready && "opacity-0",
          )}
        >
          <Fallback />
        </m.div>
        {show3d && (
          <CanvasBoundary onError={() => setFailed(true)}>
            <div
              data-hero-canvas
              className={cn(
                "absolute inset-0 transition-opacity duration-700",
                !ready && "opacity-0",
              )}
            >
              <HeroCanvas
                tier={tier}
                symbols={breakpoint === "mobile" ? 2 : 4}
                climb={breakpoint === "laptop" || breakpoint === "desktop"}
                running={inViewport}
                onReady={() => setReady(true)}
                onLost={() => setFailed(true)}
              />
            </div>
          </CanvasBoundary>
        )}
        {/* "Drag me": goes away once the visitor has. */}
        <span
          className={cn(
            "absolute right-3 bottom-3 grid size-9 place-items-center rounded-full border border-border-soft bg-white/80 text-ampy-royal transition-opacity duration-500 motion-reduce:hidden laptop:hidden",
            touched && "opacity-0",
          )}
        >
          <MoveHorizontal className="size-5" />
        </span>
        <GoldSparkle ref={sparkle} />
      </div>
    </div>
  );
}

function Fallback() {
  return (
    // `relative`: the image's box must not change when the reveal ends (that counts
    // as a layout shift).
    <div
      data-reveal="load"
      // Fully hidden at first, so the headline stays the LCP.
      className="relative size-full [--reveal-opacity:0]"
    >
      <Image
        src={heroFallback}
        alt=""
        fill
        loading="eager"
        fetchPriority="low"
        sizes="(min-width: 64rem) 50vw, (min-width: 48rem) 480px, 380px"
        className="object-contain motion-safe:animate-hero-float"
      />
    </div>
  );
}
