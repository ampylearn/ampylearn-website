import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * WCAG 2.2 AA, automated part: axe on every page, at every viewport, with and
 * without reduced motion (playwright.config.ts), plus the booking dialog and
 * the mobile menu open. The manual checks are in docs/ACCESSIBILITY.md.
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const PAGES = [
  "/",
  "/academic-team",
  "/book",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/refund-policy",
  // The 404 page; the error page is the same StatusPage component.
  "/this-page-does-not-exist",
];

/** Opens a page without the preloader and scrolls it through once, so that
 * every scroll-triggered section has revealed its content for axe to see. */
async function load(page: Page, path: string) {
  const separator = path.includes("?") ? "&" : "?";
  await page.goto(`${path}${separator}loader=skip`);
  await page.waitForLoadState("networkidle");
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = page.viewportSize()!.height / 2;
  for (let y = 0; y < height; y += step) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
}

async function expectNoViolations(page: Page, include?: string) {
  let builder = new AxeBuilder({ page }).withTags(TAGS);
  if (include) builder = builder.include(include);
  const { violations } = await builder.analyze();
  const summary = violations.map(
    ({ id, impact, nodes }) =>
      `${id} (${impact}): ${nodes
        .slice(0, 3)
        .map((node) => node.target.join(" "))
        .join(" | ")}`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
}

for (const path of PAGES) {
  test(`axe: ${path}`, async ({ page }) => {
    await load(page, path);
    await expectNoViolations(page);
  });
}

test("axe: booking dialog open", async ({ page }) => {
  await load(page, "/");
  await page
    .getByRole("button", { name: "Start Your Free Exploration Session" })
    .filter({ visible: true })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(500);
  await expectNoViolations(page, '[role="dialog"]');

  // Esc closes it and gives focus back to the button that opened it.
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.locator(":focus")).toHaveText(
    "Start Your Free Exploration Session",
  );
});

test("axe: mobile menu open", async ({ page }) => {
  await load(page, "/");
  const open = page.getByRole("button", { name: "Open menu" });
  test.skip(!(await open.isVisible()), "No menu at this width");
  await open.click();
  const menu = page.getByRole("dialog");
  await expect(menu).toBeVisible();
  await page.waitForTimeout(500);
  await expectNoViolations(page, '[role="dialog"]');

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
});

test("keyboard: the skip link is the first stop and moves focus to main", async ({
  page,
}) => {
  await load(page, "/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("pause animations: the footer switch stops looping animations", async ({
  page,
}) => {
  await load(page, "/academic-team");
  const toggle = page.getByRole("button", { name: "Pause animations" });
  await toggle.focus();
  await expect(toggle).toBeVisible(); // hidden until it has focus
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute(
    "data-animations",
    "paused",
  );
  const playState = await page
    .locator("[class*='animate-twinkle']")
    .first()
    .evaluate((element) => getComputedStyle(element).animationPlayState);
  expect(playState).toBe("paused");

  // Remembered on the next visit.
  await load(page, "/academic-team");
  await expect(page.locator("html")).toHaveAttribute(
    "data-animations",
    "paused",
  );
});
