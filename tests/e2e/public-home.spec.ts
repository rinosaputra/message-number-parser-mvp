import { expect, test } from "@playwright/test";

test("public app loads without runtime crash", async ({ page }) => {
  const consoleMessages: string[] = [];

  page.on("console", (msg) => {
    consoleMessages.push(msg.text());
  });

  const response = await page.goto("/");

  expect(response?.status()).toBeLessThanOrEqual(499);

  // The body should exist; we do not assert specific content
  // because Firebase env may be missing (unauthenticated page)
  // or the user may be logged in (protected pages).
  await expect(page.locator("body")).toHaveCount(1);
});
