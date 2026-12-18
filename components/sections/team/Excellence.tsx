import {
  Award,
  BookOpenText,
  GraduationCap,
  Medal,
  Microscope,
  Star,
  Stethoscope,
  Target,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import dynamic from "next/dynamic";

import { TwinkleStar } from "@/components/sections/home/parents/TwinkleStar";
import { team } from "@/content/team";

import { AchievementCard } from "./AchievementCard";
import { TeamSection } from "./TeamSection";

// Still rendered on the server; only its JavaScript is split off.
const OneChild = dynamic(() => import("./OneChild").then((m) => m.OneChild));

/** In place of the document's emoji bullets. */
const ICONS: Record<string, LucideIcon> = {
  "physics-gold-medalist": Medal,
  "cuet-pg-rank-1": Trophy,
  "iit-jam-top-300": TrendingUp,
  "csir-net-jrf": Microscope,
  "jee-main-jest": Target,
  "maths-ctet-bed": GraduationCap,
  "springer-research": BookOpenText,
  "cgpa-board-results": Star,
  "medical-background": Stethoscope,
  "best-math-mentor": Award,
};

const FEATURED = new Set([
  "physics-gold-medalist",
  "cuet-pg-rank-1",
  "csir-net-jrf",
]);
/** With these two, rows of 2, 3 and 4 columns all fill up in order. */
const WIDE = new Set(["physics-gold-medalist", "csir-net-jrf"]);

export function Excellence() {
  const { heading, items, closingLine } = team.excellence;

  return (
    <TeamSection
      id="excellence"
      title={heading}
      icon={<TwinkleStar />}
      highlight={["Excellence"]}
      surface
    >
      <div className="grid gap-5 tablet:grid-cols-2 laptop:grid-cols-3 laptop:gap-6 desktop:grid-cols-4">
        {items.map((achievement, index) => {
          const Icon = ICONS[achievement.id];
          return (
            <AchievementCard
              key={achievement.id}
              index={index}
              achievement={achievement}
              icon={<Icon className="size-6" />}
              featured={FEATURED.has(achievement.id)}
              wide={WIDE.has(achievement.id)}
            />
          );
        })}
      </div>

      <OneChild>{closingLine}</OneChild>
    </TeamSection>
  );
}
