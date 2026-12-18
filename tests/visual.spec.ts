import { expect, test, type Page } from "@playwright/test";

/*
 * Visual regression: every page, full length, at 390, 820, 1280 and 1920
 * (the visual-* projects in playwright.config.ts, all with reduced motion).
 *
 *   npm run test:visual                      compare with the baselines
 *   npm run test:visual -- --update-snapshots  accept a deliberate change
 *
 * Baselines depend on the operating system's font rendering: the committed
 * ones are from Windows (-win32). On Linux CI, make that platform's own
 * baselines once with --update-snapshots.
 */

const PAGES = [
  ["home", "/"],
  ["academic-team", "/academic-team"],
  ["book", "/book"],
  ["contact", "/contact"],
  ["privacy-policy", "/privacy-policy"],
  ["terms", "/terms"],
  ["refund-policy", "/refund-policy"],
  ["not-found", "/this-page-does-not-exist"],
] as const;

/** Every section revealed, back at the top, nothing still moving. */
async function settle(page: Page, path: string) {
  await page.goto(`${path}?loader=skip`);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = page.viewportSize()!.height / 2;
  for (let y = 0; y < height; y += step) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  // Motion's fades (reduced motion keeps them) and lazy images.
  await page.waitForTimeout(1500);
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete),
  );
}

for (const [name, path] of PAGES) {
  test(`visual: ${name}`, async ({ page }) => {
    await settle(page, path);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      // Long pages: a full-length capture takes a while.
      timeout: 30_000,
      // The year in the footer changes every January.
      mask: [page.getByText(/© \d{4}/)],
    });
  });
}
