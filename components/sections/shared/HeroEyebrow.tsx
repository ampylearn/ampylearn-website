import { StarBurst } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";

/** Gold star and a short line above a hero's h1, from laptop up. Decorative. */
export function HeroEyebrow() {
  return (
    <Reveal
      trigger="load"
      className="mb-4 flex items-center gap-3 max-laptop:hidden"
    >
      <StarBurst className="size-6" />
      <span aria-hidden className="block hairline-gradient w-20" />
    </Reveal>
  );
}
