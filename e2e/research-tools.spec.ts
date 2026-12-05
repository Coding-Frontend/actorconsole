import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "actorconsole.cookie-consent",
      JSON.stringify({ version: 1, choice: "essential", timestamp: Date.now() }),
    ),
  );
});

test("the retired public calculators redirect into the dashboard", async ({ page }) => {
  for (const tool of ["pricing", "seo"]) {
    await page.goto(`/tools/${tool}`);
    await expect(page).toHaveURL(new RegExp(`/login\\?callbackUrl=%2Fdashboard%2Ftools%2F${tool}`));
  }
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`compare pages and footer fit ${viewport.name} in light and dark themes`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    // localStorage needs a loaded page on the site's origin.
    await page.goto("/actors/compare");
    for (const theme of ["light", "dark"]) {
      for (const kind of ["actors", "builders"]) {
        await page.evaluate((selected) => localStorage.setItem("ac-theme", selected), theme);
        await page.goto(`/${kind}/compare`);
        await expect(page.locator("html")).toHaveAttribute(
          "class",
          theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b).*$/,
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        ).toBe(true);
        const footer = page.getByRole("contentinfo");
        const tools = footer.getByRole("navigation", { name: "Free tools", exact: true });
        await expect(tools.getByRole("link", { name: "Actor research" })).toBeVisible();
        await expect(tools.getByRole("link", { name: "Compare Actors" })).toBeVisible();
        const product = footer.getByRole("navigation", { name: "Product", exact: true });
        await expect(product.getByRole("link", { name: "Compare Actors" })).toHaveCount(0);
        await expect(product.getByRole("link", { name: "Pricing", exact: true })).toBeVisible();
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await expect(page.locator("html")).toHaveAttribute(
          "class",
          theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b).*$/,
        );
        if (process.env.CAPTURE_TOOL_SCREENSHOTS) {
          await page.screenshot({
            path: testInfo.outputPath(`${kind}-compare-${viewport.name}-${theme}.png`),
            fullPage: true,
          });
        }
      }
    }
  });
}
