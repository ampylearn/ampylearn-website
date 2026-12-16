"use client";

import { Award, DraftingCompass, Users, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";

import { StaggerItem } from "@/components/motion/Stagger";
import { TiltCard } from "@/components/motion/TiltCard";
import type { TeamEntry } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  excellence: Award,
  architect: DraftingCompass,
  "expansion-talent": Users,
};

/**
 * Use inside <Stagger>. On tablets the last card of three spans both columns,
 * with its icon beside the text.
 */
export function TeamCard({ team }: { team: TeamEntry }) {
  const reduced = useReducedMotion();
  const Icon = ICONS[team.id];

  return (
    <StaggerItem className="group tablet:last:col-span-2 laptop:last:col-span-1">
      <TiltCard className="h-full rounded-[24px]">
        <div className="flex h-full flex-col gap-5 rounded-[24px] glass p-6 shadow-soft tablet:group-last:flex-row tablet:group-last:items-center tablet:group-last:gap-7 laptop:p-8 laptop:group-last:flex-col laptop:group-last:items-stretch laptop:group-last:gap-5">
          <div
            aria-hidden
            className="size-14 shrink-0 rounded-full bg-gradient-brand p-0.5"
          >
            <div className="grid size-full place-items-center rounded-full bg-white">
              {Icon && (
                <Icon
                  className={cn(
                    "size-6",
                    team.id === "excellence"
                      ? "text-ampy-gold"
                      : "text-ampy-royal",
                  )}
                />
              )}
            </div>
          </div>
          <div className="grow">
            {/* Room for the longest name on laptops, so the three hairlines line up. */}
            <h4 className="font-display text-[1.375rem] leading-tight font-semibold text-balance laptop:flex laptop:min-h-[3lh] laptop:items-end min-[80rem]:min-h-[2lh] desktop:text-[1.5rem]">
              {team.name}
            </h4>
            <motion.div
              aria-hidden
              className="mt-4 mb-4 hairline-gradient origin-left"
              variants={{
                hidden: { scaleX: 0 },
                show: {
                  scaleX: 1,
                  transition: {
                    duration: reduced ? 0 : 0.9,
                    delay: reduced ? 0 : 0.3,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
            />
            <p className="text-muted-ink">{team.body}</p>
          </div>
        </div>
      </TiltCard>
    </StaggerItem>
  );
}
