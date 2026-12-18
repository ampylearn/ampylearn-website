import { legalMetadata } from "@/components/legal/legalMetadata";
import { LegalPage } from "@/components/legal/LegalPage";
import { terms } from "@/content/legal/terms";

export const metadata = legalMetadata(terms);

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
