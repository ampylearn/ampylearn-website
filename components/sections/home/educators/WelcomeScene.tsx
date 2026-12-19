"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { CanvasBoundary } from "@/components/three/CanvasBoundary";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useEngaged } from "@/hooks/useEngaged";
import { useInViewport } from "@/hooks/useInViewport";
import { useOnPageHide } from "@/hooks/useOnPageHide";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import still from "@/public/home/welcome.webp"; // a new file gets a new URL

const WelcomeCanvas = dynamic(
  () => import("@/components/three/WelcomeCanvas"),
  { ssr: false },
);

type WelcomeSceneProps = {
  /** What the mentor says: the first on arrival, the next with every tap. */
  greetings: string[];
  /** Names the button over the mentor. */
  tapLabel: string;
  className?: string;
};

/**
 * A 3D mentor at an open door. Follows the pointer, waves visitors in, and
 * jumps for joy when tapped. Low-end devices get a still image of it.
 */
export function WelcomeScene({
  greetings,
  tapLabel,
  className,
}: WelcomeSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const tier = useDeviceTier();
  const near = useInViewport(ref, "400px 0px");
  const visible = useInViewport(ref);
  const open = useInViewport(ref, "-20% 0px");
  const engaged = useEngaged();
  const loaderDone = useAppStore((state) => state.loaderDone);

  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [eager, setEager] = useState(false);
  const [cheers, setCheers] = useState(0);

  if (loaderDone && engaged && near && !mounted) setMounted(true);
  // Frees the graphics memory: the still image is there on return.
  useOnPageHide(() => {
    setMounted(false);
    setReady(false);
  });

  // Pointing anywhere at the panel makes everyone wave.
  useEffect(() => {
    const panel = ref.current?.closest<HTMLElement>(".meet-team");
    if (!panel) return;
    const onEnter = (event: PointerEvent) =>
      setEager(event.pointerType === "mouse");
    const onLeave = () => setEager(false);
    panel.addEventListener("pointerenter", onEnter);
    panel.addEventListener("pointerleave", onLeave);
    return () => {
      panel.removeEventListener("pointerenter", onEnter);
      panel.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const show3d = tier !== "low" && mounted && !failed;

  return (
    <div
      ref={ref}
      data-open={open}
      data-live={show3d && ready}
      className={cn("welcome relative aspect-[4/3] w-full self-end", className)}
    >
      <Image
        src={still}
        alt=""
        fill
        sizes="(min-width: 48rem) 50vw, 400px"
        className={cn(
          "object-contain transition-opacity duration-500",
          show3d && ready && "opacity-0",
        )}
      />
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
              open={open}
              eager={eager}
              cheers={cheers}
              running={visible}
              onReady={() => setReady(true)}
              onLost={() => setFailed(true)}
            />
          </div>
        </CanvasBoundary>
      )}

      <p
        aria-live="polite"
        className="welcome-bubble pointer-events-none absolute top-[7%] left-[5%] rounded-2xl bg-white px-3 py-2 text-[12.5px] leading-tight font-bold whitespace-nowrap text-ampy-navy shadow-lift laptop:px-4 laptop:py-2.5 laptop:text-base"
      >
        {/* A new key replays the pop. */}
        <span key={cheers} className={cn(cheers > 0 && "welcome-words")}>
          {greetings[cheers % greetings.length]}
        </span>
      </p>

      {/* Above the panel's link, so a tap here greets instead of leaving. */}
      <button
        type="button"
        aria-label={tapLabel}
        onClick={() => setCheers((count) => count + 1)}
        className="absolute bottom-[6%] left-[12%] z-20 h-[76%] w-[34%] cursor-pointer rounded-3xl"
      />
    </div>
  );
}
