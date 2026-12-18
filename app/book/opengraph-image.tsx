import { booking } from "@/content/booking";
import { site } from "@/content/site";
import { SHARE_IMAGE_SIZE, shareImage } from "@/lib/shareImage";

export const alt = `${site.brand}: ${booking.title}`;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareImage(booking.title, { line: booking.trustLine });
}
