import { steps } from "@/content/home";

import { StepsStory } from "./steps/StepsStory";

export function Steps() {
  return (
    <section
      id={steps.anchor}
      aria-labelledby="steps-title"
      className="relative overflow-x-clip bg-surface"
    >
      <StepsStory content={steps} />
    </section>
  );
}
