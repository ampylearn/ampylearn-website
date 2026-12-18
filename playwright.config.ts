import { defineConfig, devices } from "@playwright/test";

/**
 * npm run test:a11y (accessibility) and npm run test:visual (screenshots). Runs against a production build: `npm run build` first
 * (CI does). PW_BASE_URL points it at a server that is already running.
 * PW_CHANNEL=chrome uses the installed Chrome instead of Playwright's own.
 */
const PORT = 3111;
const baseURL = process.env.PW_BASE_URL ?? `http://localhost:${PORT}`;

const viewports = [
  { name: "phone", viewport: { width: 390, height: 844 }, touch: true },
  { name: "tablet", viewport: { width: 820, height: 1180 }, touch: true },
  { name: "laptop", viewport: { width: 1280, height: 800 }, touch: false },
  { name: "desktop", viewport: { width: 1920, height: 1080 }, touch: false },
];

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  timeout: 90_000,
  use: {
    baseURL,
    ...(process.env.PW_CHANNEL && { channel: process.env.PW_CHANNEL }),
  },
  expect: {
    // Screenshots: anti-aliasing differs a little from run to run.
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" },
  },
  projects: [
    ...viewports.flatMap(({ name, viewport, touch }) =>
      (["no-preference", "reduce"] as const).map((reducedMotion) => ({
        name: reducedMotion === "reduce" ? `${name}-reduced` : name,
        testMatch: "a11y.spec.ts",
        use: {
          ...devices["Desktop Chrome"],
          viewport,
          hasTouch: touch,
          isMobile: touch,
          reducedMotion,
        },
      })),
    ),
    // Reduced motion: still images instead of 3D, no pins, no Lenis.
    ...viewports.map(({ name, viewport, touch }) => ({
      name: `visual-${name}`,
      testMatch: "visual.spec.ts",
      use: {
        ...devices["Desktop Chrome"],
        viewport,
        hasTouch: touch,
        isMobile: touch,
        reducedMotion: "reduce" as const,
      },
    })),
  ],
  webServer: process.env.PW_BASE_URL
    ? undefined
    : {
        command: `npx next start -p ${PORT}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
