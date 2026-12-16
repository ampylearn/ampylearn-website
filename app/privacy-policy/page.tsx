import type { Metadata } from "next";

import { ComingSoon, footerLabel } from "@/components/layout/ComingSoon";

const HREF = "/privacy-policy";

export const metadata: Metadata = { title: footerLabel(HREF) };

export default function Page() {
  return <ComingSoon href={HREF} />;
}
