import { useAppStore } from "@/lib/store";

/** Called by Next.js. <RouteChange> ends what this starts. */
export function onRouterTransitionStart(url: string, type: string) {
  // Back and Forward come from memory, and #links stay on the page.
  if (type === "traverse") return;
  const { pathname } = new URL(url, window.location.href);
  if (pathname !== window.location.pathname)
    useAppStore.getState().setNavigating(true);
}
