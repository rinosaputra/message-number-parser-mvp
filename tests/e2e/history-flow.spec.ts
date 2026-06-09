import { expect, test } from "@playwright/test";

/**
 * History flow smoke tests.
 *
 * These tests register a fresh user, run the parser on the H1 sample,
 * save the result to Firestore (via the Firestore Emulator), verify
 * that the record appears in the history list, and open its detail
 * page.
 */

const H1_SAMPLE = `H1=0812-3456-7890 / 081234567891
081234567892 x 03
0812 3456 7893 * 2
+62 812 1234 7894 x 4
0812-345-7895
0812 345 7896
0812 345 7897
0812 345 7898
0812 345 7899 x 2
0812 345 7800
0812 345 7801 x 2
0812 345 7802`;

async function registerAndRunParser(page: import("@playwright/test").Page): Promise<string> {
  const email = `e2e-history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  const password = "test-password-1234";

  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/parsing/new");
  await page.getByTestId("parser-raw-input").fill(H1_SAMPLE);
  await page.getByTestId("parser-run-button").click();

  // Confirm the parser produced the expected summary before saving.
  await expect(page.getByText("Code: H1")).toBeVisible();

  return email;
}

test("save parser result and see it on /history", async ({ page }) => {
  await registerAndRunParser(page);

  // The save form's title is pre-filled from the code; just submit it.
  const titleInput = page.getByTestId("parsing-title-input");
  await expect(titleInput).toBeVisible();
  await titleInput.fill("H1 - e2e");

  await page.getByTestId("save-parsing-button").click();

  // A success alert confirms the save landed in the Firestore Emulator.
  await expect(page.getByTestId("save-parsing-success")).toBeVisible();

  // Visit /history and confirm the new record is listed.
  await page.goto("/history");
  await expect(page).toHaveURL(/\/history$/);

  const list = page.getByTestId("history-list");
  await expect(list).toBeVisible();
  await expect(list.getByTestId("history-list-item").first()).toBeVisible();
  await expect(page.getByText("H1 - e2e")).toBeVisible();
});

test("open a saved record detail page", async ({ page }) => {
  await registerAndRunParser(page);

  // Save the record.
  const titleInput = page.getByTestId("parsing-title-input");
  await titleInput.fill("H1 detail - e2e");
  await page.getByTestId("save-parsing-button").click();
  await expect(page.getByTestId("save-parsing-success")).toBeVisible();

  // Click the "View in history" link from the success alert.
  await page.getByTestId("save-parsing-view-link").click();

  // The detail page URL should be /history/:parsingId.
  await expect(page).toHaveURL(/\/history\/[^/]+$/);

  // The detail page should render the saved title.
  await expect(page.getByText("H1 detail - e2e")).toBeVisible();
});

test("/history shows empty state for a new user with no records", async ({ page }) => {
  // Register a brand-new user without saving anything.
  const email = `e2e-empty-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("test-password-1234");
  await page.getByLabel("Confirm password").fill("test-password-1234");
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/history");
  await expect(page).toHaveURL(/\/history$/);

  // History list should not be present; the empty state is shown.
  await expect(page.getByTestId("history-list")).toHaveCount(0);
});
