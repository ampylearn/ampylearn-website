import { create } from "zustand";

export type BookingPrefill = { gradeBand?: "6-8" | "9-10" | "11-12" };

type AppState = {
  /** 0..1, written by GSAP and read by the 3D hero. */
  heroProgress: number;
  setHeroProgress: (progress: number) => void;

  /** The same for the Academic Team page's hero. */
  teamHeroProgress: number;
  setTeamHeroProgress: (progress: number) => void;

  /** -1..1: how far a finger has turned the 3D hero. */
  heroTurn: number;
  setHeroTurn: (turn: number) => void;
  /** Counts taps on the 3D hero. */
  heroTaps: number;
  tapHero: () => void;

  bookingOpen: boolean;
  bookingPrefill: BookingPrefill | null;
  openBooking: (prefill?: BookingPrefill) => void;
  closeBooking: () => void;

  /** Mobile and tablet menu sheet. */
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;

  /** A page has been asked for and is not on screen yet. */
  navigating: boolean;
  setNavigating: (navigating: boolean) => void;
  /** 404 and error pages: no sticky CTA bar. */
  ctaHidden: boolean;
  setCtaHidden: (hidden: boolean) => void;

  loaderDone: boolean;
  setLoaderDone: () => void;

  /** The footer switch (WCAG 2.2.2): every looping animation stands still. */
  animationsPaused: boolean;
  setAnimationsPaused: (paused: boolean) => void;
};

/** Remembered on this device. Also read by loaderScript before first paint. */
export const PAUSE_KEY = "ampylearn:animations-paused";

/**
 * Select single values: `useAppStore((s) => s.bookingOpen)`.
 * In useFrame(), read `useAppStore.getState().heroProgress` to avoid re-renders.
 */
export const useAppStore = create<AppState>()((set) => ({
  // False on the server and in the first render; PauseAnimations then reads
  // the saved choice, which loaderScript put on <html> for CSS already.
  animationsPaused: false,
  setAnimationsPaused: (animationsPaused) => {
    const root = document.documentElement;
    if (animationsPaused) root.dataset.animations = "paused";
    else delete root.dataset.animations;
    try {
      if (animationsPaused) localStorage.setItem(PAUSE_KEY, "1");
      else localStorage.removeItem(PAUSE_KEY);
    } catch {
      // Storage blocked: the choice lasts until the page is left.
    }
    set({ animationsPaused });
  },

  heroProgress: 0,
  setHeroProgress: (heroProgress) => set({ heroProgress }),

  teamHeroProgress: 0,
  setTeamHeroProgress: (teamHeroProgress) => set({ teamHeroProgress }),

  heroTurn: 0,
  setHeroTurn: (heroTurn) => set({ heroTurn }),
  heroTaps: 0,
  tapHero: () => set((state) => ({ heroTaps: state.heroTaps + 1 })),

  bookingOpen: false,
  bookingPrefill: null,
  openBooking: (prefill) =>
    set({ bookingOpen: true, bookingPrefill: prefill ?? null }),
  // The prefill stays until the next open, so the form does not change while
  // the sheet animates out.
  closeBooking: () => set({ bookingOpen: false }),

  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen }),

  navigating: false,
  setNavigating: (navigating) => set({ navigating }),
  ctaHidden: false,
  setCtaHidden: (ctaHidden) => set({ ctaHidden }),

  // False only while the preloader is really playing (see loaderScript.ts).
  loaderDone:
    typeof document === "undefined" ||
    document.documentElement.dataset.loader !== "full",
  setLoaderDone: () => set({ loaderDone: true }),
}));
