"use client";

// The only place GSAP is set up. Import GSAP from "@/lib/gsap". Only pages
// with scroll timelines load it; the layout talks to it through
// "@/lib/scrollTriggerBridge". Plugins one page needs are registered there
// (SplitText in SplitHeadline, MotionPath in the preloader's timeline).
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { connectScrollTrigger } from "./scrollTriggerBridge";

gsap.registerPlugin(useGSAP, ScrollTrigger);

if (typeof window !== "undefined") {
  // The mobile address bar showing or hiding must not cause jumps.
  ScrollTrigger.config({ ignoreMobileResize: true });
  connectScrollTrigger(ScrollTrigger);

  // Development: how many ScrollTriggers this page has, after each refresh.
  // A number that grows from one visit to the next is a leak.
  if (process.env.NODE_ENV === "development")
    ScrollTrigger.addEventListener("refresh", () =>
      console.debug(
        `[gsap] ${ScrollTrigger.getAll().length} ScrollTriggers on ${location.pathname}`,
      ),
    );
}

export { gsap, ScrollTrigger, useGSAP };
