import { ScrollCue } from "@/components/sections/shared/ScrollCue";
import { hero } from "@/content/home";

import { HeroText } from "./HeroText";
import { HeroVisual } from "./HeroVisual";

/** Mobile and tablet: the diagram, then the text. Laptop and up: side by side. */
export function Hero() {
  return (
    <section
      data-hero
      className="relative flex flex-col overflow-clip laptop:min-h-[calc(100svh-var(--header-h)-2rem)] laptop:justify-center desktop:max-h-[max(1000px,100%)]"
    >
      <div className="relative z-10 container-ampy pt-6 pb-10 tablet:pt-9 tablet:pb-14 laptop:pt-4 laptop:pb-12">
        <div className="mx-auto laptop:mx-0 laptop:w-[55%] laptop:pr-10 desktop:w-1/2 desktop:pr-0">
          <HeroText {...hero} />
        </div>
      </div>
      <HeroVisual />
      <ScrollCue />
    </section>
  );
}
