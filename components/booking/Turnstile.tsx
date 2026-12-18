"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

const SITE_KEY = process.env.TURNSTILE_SITE_KEY; // put in by next.config.ts
const SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** How long a submit waits for the check to finish. */
const WAIT_MS = 8000;

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileHandle = {
  /** undefined if the check is off, blocked or too slow. */
  getToken: () => Promise<string | undefined>;
  /** Each token works once. */
  reset: () => void;
};

let script: Promise<TurnstileApi | undefined> | undefined;

const load = () =>
  (script ??= new Promise((resolve) => {
    const tag = document.createElement("script");
    tag.src = SCRIPT;
    tag.async = true;
    tag.onload = () => resolve(window.turnstile);
    tag.onerror = () => {
      script = undefined; // try again next time
      resolve(undefined);
    };
    document.head.append(tag);
  }));

/**
 * Cloudflare's bot check, invisible unless it is unsure, and never a puzzle.
 * Renders and loads nothing without TURNSTILE_SITE_KEY.
 */
export function Turnstile({ ref }: { ref: Ref<TurnstileHandle> }) {
  const box = useRef<HTMLDivElement>(null);
  const token = useRef<string>(undefined);
  const widget = useRef<{ api: TurnstileApi; id: string }>(undefined);

  useImperativeHandle(ref, () => ({
    getToken: async () => {
      if (!SITE_KEY) return undefined;
      for (let waited = 0; !token.current && waited < WAIT_MS; waited += 200)
        await new Promise((resolve) => setTimeout(resolve, 200));
      return token.current;
    },
    reset: () => {
      token.current = undefined;
      widget.current?.api.reset(widget.current.id);
    },
  }));

  useEffect(() => {
    if (!SITE_KEY) return;
    let gone = false;

    load().then((api) => {
      if (!api || gone || !box.current) return;
      const id = api.render(box.current, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        callback: (value: string) => {
          token.current = value;
        },
        "expired-callback": () => {
          token.current = undefined;
        },
        "error-callback": () => true, // Cloudflare tries again by itself
      });
      widget.current = { api, id };
    });

    return () => {
      gone = true;
      token.current = undefined;
      widget.current?.api.remove(widget.current.id);
      widget.current = undefined;
    };
  }, []);

  return SITE_KEY ? <div ref={box} className="empty:hidden" /> : null;
}
