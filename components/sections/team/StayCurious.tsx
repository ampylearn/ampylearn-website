import { team } from "@/content/team";

import { CuriousCards } from "./curious/CuriousCards";
import { GlowingBulb } from "./curious/GlowingBulb";
import { TeamSection } from "./TeamSection";

export function StayCurious() {
  const { heading, items } = team.curious;

  return (
    <TeamSection
      id="stay-curious"
      title={heading}
      icon={<GlowingBulb />}
      highlight={["Curious"]}
    >
      <CuriousCards points={items} labelledBy="stay-curious-title" />
    </TeamSection>
  );
}
