"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useInViewport } from "@/hooks/useInViewport";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
// New files get new URLs. The animation plays once and stays on its last frame.
import last from "@/public/home/presenter-end.webp";
import first from "@/public/home/presenter-start.webp";
import animation from "@/public/home/presenter.webp";

/** On a slow connection the sentence does not wait longer than this. */
const PATIENCE_MS = 2500;

/**
 * Scrolled into view, the presenter opens his hands while the pieces of the
 * sentence (`children`) fly together: see meet-team.css. It plays again on
 * every return. Reduced or paused motion gets the end result.
 */
export function Presenter({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const near = useInViewport(ref, "600px 0px");
  const visible = useInViewport(ref);
  const centred = useInViewport(ref, "-38% 0px");
  const reduced = useReducedMotion();
  const paused = useAppStore((state) => state.animationsPaused);
  const loaderDone = useAppStore((state) => state.loaderDone);
  const calm = reduced || paused;

  const [file, setFile] = useState<Blob | null>(null);
  const [arrived, setArrived] = useState(false);
  /** "live": the animation runs. "still": it did not arrive in time. */
  const [stage, setStage] = useState<"idle" | "live" | "still">("idle");

  if (centred && visible && loaderDone && !arrived) setArrived(true);
  if (!visible && arrived) {
    setArrived(false);
    setStage("idle");
  }

  const wanted = near && loaderDone && !calm && !file;
  useEffect(() => {
    if (!wanted) return;
    const request = new AbortController();
    fetch(animation.src, { signal: request.signal })
      .then((response) => (response.ok ? response.blob() : null))
      .then(setFile)
      .catch(() => {}); // the still images take over
    return () => request.abort();
  }, [wanted]);

  useEffect(() => {
    const image = picture.current;
    if (!arrived || calm || !image) return;
    if (!file) {
      const timer = setTimeout(() => setStage("still"), PATIENCE_MS);
      return () => clearTimeout(timer);
    }
    // Only a new address makes a browser play it from the start.
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => {
      image.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [arrived, calm, file]);

  const shown = calm ? "calm" : stage;

  return (
    <div ref={ref} data-stage={shown} className="presenter absolute inset-0">
      {/* His body, not the picture, is in the middle: hence the 52%. */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/2 aspect-[670/540] h-[76%] -translate-x-[52%] tablet:h-[90%]"
      >
        <Image
          src={first}
          alt=""
          fill
          sizes="(min-width: 48rem) 620px, 400px"
          className={cn(shown !== "idle" && "opacity-0")}
        />
        <Image
          src={last}
          alt=""
          fill
          sizes="(min-width: 48rem) 620px, 400px"
          className={cn(shown !== "still" && shown !== "calm" && "opacity-0")}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- restarted by hand */}
        <img
          ref={picture}
          alt=""
          onLoad={() => setStage("live")}
          className={cn(
            "absolute inset-0 size-full",
            shown !== "live" && "opacity-0",
          )}
        />
      </div>

      <div className="absolute inset-x-4 bottom-4 flex justify-center tablet:bottom-7 short:bottom-3">
        {children}
      </div>
    </div>
  );
}
