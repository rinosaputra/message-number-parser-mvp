import { expect, test } from "@playwright/test";

/**
 * Parser flow smoke tests.
 *
 * These tests register a fresh user, navigate to /parsing/new, paste
 * the default H1 sample, run the parser, and verify the summary and
 * the four result tabs (Table, Raw Groups, JSON, Trace).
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

async function registerAndOpenParser(page: import("@playwright/test").Page): Promise<string> {
  const email = `e2e-parser-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  const password = "test-password-1234";

  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/parsing/new");
  await expect(page).toHaveURL(/\/parsing\/new$/);

  return email;
}

test("paste default H1 sample, run parser, see summary", async ({ page }) => {
  await registerAndOpenParser(page);

  const textarea = page.getByTestId("parser-raw-input");
  await expect(textarea).toBeEnabled();
  await textarea.fill(H1_SAMPLE);

  await page.getByTestId("parser-run-button").click();

  // The parser-summary grid renders one card per summary field.
  await expect(page.getByTestId("summary-code")).toBeVisible();
  await expect(page.getByText("Source Rows: 12")).toBeVisible();
  await expect(page.getByText("Extracted Groups: 13")).toBeVisible();
  await expect(page.getByText("Atomic Items: 93")).toBeVisible();
  await expect(page.getByText("Total Quantity: 395")).toBeVisible();
});

test("parser result tabs render Table, Raw Groups, JSON, Trace", async ({ page }) => {
  await registerAndOpenParser(page);

  await page.getByTestId("parser-raw-input").fill(H1_SAMPLE);
  await page.getByTestId("parser-run-button").click();

  // Default tab is Table — a numeric value from the H1 sample should be
  // visible inside the table.
  await expect(page.getByRole("table")).toBeVisible();

  // Switch through the other tabs and verify each one renders.
  await page.getByRole("tab", { name: /raw groups/i }).click();
  await expect(page.getByRole("tabpanel")).toBeVisible();

  await page.getByRole("tab", { name: /^json$/i }).click();
  await expect(page.getByRole("tabpanel")).toBeVisible();

  await page.getByRole("tab", { name: /trace/i }).click();
  await expect(page.getByRole("tabpanel")).toBeVisible();
});

test("Clear draft button resets the textarea", async ({ page }) => {
  await registerAndOpenParser(page);

  const textarea = page.getByTestId("parser-raw-input");
  await textarea.fill("H1=0812-3456-7890 x 2");

  const clearButton = page.getByTestId("parser-clear-button");
  await expect(clearButton).toBeEnabled();
  await clearButton.click();

  // Confirmation dialog appears — confirm the clear.
  await page
    .getByRole("button", { name: /clear draft/i })
    .last()
    .click();

  await expect(textarea).toHaveValue("");
});
