"use client";

import "./one-child.css";

import { Fragment, useRef } from "react";

import { StarBurst } from "@/components/brand/motifs";
import { gsap, useGSAP } from "@/lib/gsap";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { cn } from "@/lib/utils";

/**
 * The section's last line, under the gold star. On laptops a light from every
 * card's badge flies into the star as you scroll; tablets and phones get simpler
 * reveals. All GSAP, so that no element is ever shared with Motion.
 */
export function OneChild({ children }: { children: string }) {
  const block = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);

  const words = children.split(" ");

  useGSAP(
    () => {
      gsap.matchMedia().add(media, (context) => {
        const { laptopUp, tablet, reduce } =
          context.conditions as MediaConditions;
        if (reduce) return;

        const wordElements = [...line.current!.children];
        const last = wordElements.at(-1)!;
        const wipe = [
          { backgroundPosition: "100% 0" },
          { backgroundPosition: "0% 0", ease: "power1.inOut" },
        ] as const;

        if (laptopUp) {
          const badges = [
            ...block
              .current!.closest("section")!
              .querySelectorAll("[data-badge]"),
          ];
          const dots = badges.map(() => {
            const dot = document.createElement("div");
            dot.className =
              "absolute -top-1.5 -left-1.5 size-3 rounded-full bg-ampy-cyan shadow-[0_0_14px_5px_rgb(8_212_212/0.45)]";
            layer.current!.append(dot);
            return dot;
          });

          // Both scroll together, so the distance holds at any scroll position.
          const centre = (element: Element, axis: "x" | "y") => {
            const box = element.getBoundingClientRect();
            const origin = layer.current!.getBoundingClientRect();
            return axis === "x"
              ? box.left + box.width / 2 - origin.left
              : box.top + box.height / 2 - origin.top;
          };

          // A staggered tween hides only its first word before it starts.
          gsap.set(wordElements, { opacity: 0, y: 24 });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: block.current,
              start: "top 92%",
              end: "center 52%",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });
          dots.forEach((dot, index) => {
            const at = index * 0.015;
            timeline
              .fromTo(
                dot,
                {
                  x: () => centre(badges[index], "x"),
                  y: () => centre(badges[index], "y"),
                },
                {
                  x: () => centre(star.current!, "x"),
                  y: () => centre(star.current!, "y"),
                  duration: 0.45,
                  ease: "power1.in",
                },
                at,
              )
              .fromTo(
                dot,
                { opacity: 0 },
                { opacity: 1, duration: 0.06, ease: "none" },
                at,
              )
              .to(dot, { opacity: 0, duration: 0.05, ease: "none" }, at + 0.43);
          });
          timeline
            .to(star.current, { scale: 1.2, duration: 0.1 }, 0.5)
            .to(star.current, { scale: 1, duration: 0.12 }, 0.6)
            .fromTo(
              wordElements,
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.14, stagger: 0.035 },
              0.5,
            )
            .fromTo(last, wipe[0], { ...wipe[1], duration: 0.14 }, 0.86);

          return () => dots.forEach((dot) => dot.remove());
        }

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: block.current,
            start: "top 80%",
            once: true,
          },
        });
        if (tablet) {
          timeline
            .from(star.current, {
              scale: 0.5,
              opacity: 0,
              duration: 0.6,
              ease: "back.out(2.5)",
            })
            .from(
              wordElements,
              {
                opacity: 0,
                y: 18,
                duration: 0.5,
                stagger: 0.07,
                ease: "power2.out",
              },
              0.25,
            )
            .fromTo(last, wipe[0], { ...wipe[1], duration: 0.6 }, ">-0.1");
        } else {
          timeline
            .from(star.current, { opacity: 0, duration: 0.4 })
            .from(
              line.current,
              { opacity: 0, y: 12, duration: 0.45, ease: "power2.out" },
              0.1,
            );
        }
      });
    },
    { scope: block },
  );

  return (
    <>
      <div
        ref={layer}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
      />
      <div
        ref={block}
        className="flex flex-col items-center pt-20 pb-4 text-center tablet:pt-24 laptop:pt-32 laptop:pb-8"
      >
        <div ref={star}>
          <StarBurst className="size-12 laptop:size-16" />
        </div>
        <p
          ref={line}
          className="mt-5 font-display text-[1.625rem] leading-[1.2] font-semibold text-balance tablet:text-[2.125rem] laptop:text-[2.75rem] desktop:text-[3.25rem]"
        >
          {words.map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span
                className={cn(
                  "inline-block",
                  index === words.length - 1 && "one-child-last",
                )}
              >
                {word}
              </span>
            </Fragment>
          ))}
        </p>
      </div>
    </>
  );
}
