"use client";

import { useEffect, type CSSProperties } from "react";

import { logoSources } from "@/components/brand/Logo";
import { system } from "@/content/system";
import { reportError } from "@/lib/monitoring";

const button: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box",
  minHeight: 52,
  padding: "0 32px",
  border: "1px solid #032778",
  borderRadius: 18,
  font: "inherit",
  fontWeight: 600,
  textDecoration: "none",
  cursor: "pointer",
};

/**
 * The layout itself failed, so nothing of it can be used here: no global styles,
 * no fonts, no components that need them.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);

  return (
    <html lang="en-IN">
      <head>
        <title>{system.error.heading}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        {/* Inline styles cannot do these. */}
        <style>{`
          :focus-visible { outline: 3px solid #eeab2b; outline-offset: 3px; }
          @media (max-width: 47.99rem) { .actions { flex-direction: column; } }
        `}</style>
      </head>
      <body
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
          minHeight: "100svh",
          margin: 0,
          padding: "48px 20px",
          background: "#fff",
          color: "#032778",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          fontSize: 17,
          lineHeight: 1.6,
          textAlign: "center",
        }}
      >
        <main style={{ width: "100%", maxWidth: 480 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the exact file */}
          <img
            src={logoSources.wordmark.src}
            alt="AmpyLearn"
            width={logoSources.wordmark.width}
            height={logoSources.wordmark.height}
            style={{
              display: "block",
              width: 220,
              height: "auto",
              margin: "0 auto",
            }}
          />
          <div role="alert">
            <h1
              style={{
                margin: "32px 0 0",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "clamp(1.75rem, 6vw, 2.5rem)",
                fontWeight: 600,
                lineHeight: 1.2,
              }}
            >
              {system.error.heading}
            </h1>
            <p style={{ margin: "12px 0 32px" }}>{system.error.line}</p>
          </div>
          <div
            className="actions"
            style={{ display: "flex", justifyContent: "center", gap: 12 }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{ ...button, background: "#032778", color: "#fff" }}
            >
              {system.retry}
            </button>
            {/* Not <Link>: a full reload starts clean. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{ ...button, background: "#fff", color: "#032778" }}
            >
              {system.home}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
