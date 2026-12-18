"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function CopyButton({ value, what }: { value: string; what: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast("Copied");
    } catch {
      // Not allowed here: the value can still be selected by hand.
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      title="Copy"
      aria-label={`Copy: ${what}`}
      onClick={copy}
      className="text-ampy-royal active:bg-surface"
    >
      <Copy aria-hidden className="size-5" />
    </Button>
  );
}
