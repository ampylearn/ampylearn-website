import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { robots: { index: false } };

/** Development only: the legal template with fake text. A 404 in production. */
export default async function LegalPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const { legalFixture } = await import("@/content/legal/__fixture__");
  return <LegalPage doc={legalFixture} />;
}
