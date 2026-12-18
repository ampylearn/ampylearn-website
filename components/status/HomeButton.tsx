import Link from "next/link";

import { Button } from "@/components/ui/button";
import { system } from "@/content/system";

export function HomeButton({ variant }: { variant: "brand" | "outline" }) {
  return (
    <Button asChild variant={variant} size="lg">
      <Link href="/">{system.home}</Link>
    </Button>
  );
}
