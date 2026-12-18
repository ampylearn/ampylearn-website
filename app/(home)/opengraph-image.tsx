import { hero } from "@/content/home";
import { site } from "@/content/site";
import { SHARE_IMAGE_SIZE, shareImage } from "@/lib/shareImage";

export const alt = `${site.brand}: ${hero.headline}`;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareImage(hero.headline);
}
