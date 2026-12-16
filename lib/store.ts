import { create } from "zustand";

export type BookingPrefill = { gradeBand?: "6-8" | "9-10" | "11-12" };

type AppState = {
  /** 0..1, written by GSAP and read by the 3D hero. */
  heroProgress: number;
  setHeroProgress: (progress: number) => void;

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

  loaderDone: boolean;
  setLoaderDone: () => void;
};

/**
 * Select single values: `useAppStore((s) => s.bookingOpen)`.
 * In useFrame(), read `useAppStore.getState().heroProgress` to avoid re-renders.
 */
export const useAppStore = create<AppState>()((set) => ({
  heroProgress: 0,
  setHeroProgress: (heroProgress) => set({ heroProgress }),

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

  // False only while the preloader is really playing (see loaderScript.ts).
  loaderDone:
    typeof document === "undefined" ||
    document.documentElement.dataset.loader !== "full",
  setLoaderDone: () => set({ loaderDone: true }),
}));
