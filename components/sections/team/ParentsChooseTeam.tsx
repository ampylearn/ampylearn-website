import { PARENTS_NUMBERING, team } from "@/content/team";

import { ReasonsStory } from "./parents/ReasonsStory";
import { TeamSection } from "./TeamSection";

export function ParentsChooseTeam() {
  const { heading, items } = team.parentsChoose;

  const reasons = items.map(({ id, sourceNumber, title, body }, index) => ({
    id,
    title,
    body,
    numeral: String(
      PARENTS_NUMBERING === "source" ? sourceNumber : index + 1,
    ).padStart(2, "0"),
  }));

  return (
    <TeamSection
      id="why-parents"
      title={heading}
      highlight={["AmpyLearn"]}
      surface
      // The document sets this title larger than the others.
      headingClassName="text-[length:calc(var(--text-h2)*1.1)] leading-[1.1]"
    >
      <ReasonsStory reasons={reasons} />
    </TeamSection>
  );
}
