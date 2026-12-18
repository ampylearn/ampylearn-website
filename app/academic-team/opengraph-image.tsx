import { site } from "@/content/site";
import { team } from "@/content/team";
import { SHARE_IMAGE_SIZE, shareImage } from "@/lib/shareImage";

export const alt = `${site.brand}: ${team.hero.h1}`;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareImage(team.hero.h1, { star: true });
}
