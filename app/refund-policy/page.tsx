import { legalMetadata } from "@/components/legal/legalMetadata";
import { LegalPage } from "@/components/legal/LegalPage";
import { refundPolicy } from "@/content/legal/refund-policy";

export const metadata = legalMetadata(refundPolicy);

export default function RefundPolicyPage() {
  return <LegalPage doc={refundPolicy} />;
}
