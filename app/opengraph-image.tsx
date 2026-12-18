import { site } from "@/content/site";
import { brandShareImage, SHARE_IMAGE_SIZE } from "@/lib/shareImage";

// Every page without its own: the brand alone, no text.
export const alt = site.brand;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return brandShareImage();
}
