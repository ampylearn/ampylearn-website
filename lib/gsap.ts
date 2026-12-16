"use client";

// The only place GSAP plugins are registered. Import GSAP from "@/lib/gsap".
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, MotionPathPlugin, ScrollTrigger, SplitText);

if (typeof window !== "undefined") {
  // The mobile address bar showing or hiding must not cause jumps.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
