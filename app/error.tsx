"use client";

import { useEffect } from "react";

import { HomeButton } from "@/components/status/HomeButton";
import { StatusPage } from "@/components/status/StatusPage";
import { Button } from "@/components/ui/button";
import { system } from "@/content/system";
import { reportError } from "@/lib/monitoring";

type ErrorPageProps = {
  error: unknown;
  /** Fetches and renders the page again. (`reset` would not fetch.) */
  retry: () => void;
};

/** A page failed to render. The header and footer still work. */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);

  return (
    <div role="alert">
      <StatusPage
        {...system.error}
        actions={
          <>
            <Button variant="brand" size="lg" onClick={() => retry()}>
              {system.retry}
            </Button>
            <HomeButton variant="outline" />
          </>
        }
      />
    </div>
  );
}
