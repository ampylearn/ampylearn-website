import type { Metadata } from "next";

import { ComingSoon, footerLabel } from "@/components/layout/ComingSoon";

const HREF = "/refund-policy";

export const metadata: Metadata = { title: footerLabel(HREF) };

export default function Page() {
  return <ComingSoon href={HREF} />;
}
