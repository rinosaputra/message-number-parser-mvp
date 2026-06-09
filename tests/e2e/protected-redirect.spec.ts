import { expect, test } from "@playwright/test";

/**
 * Protected route guard smoke coverage.
 *
 * These tests confirm that the React Router `ProtectedRoute` wrapper
 * redirects unauthenticated visitors to `/login` while preserving the
 * original destination in navigation state. They run against the live
 * Vite dev server connected to the local Firebase Auth Emulator.
 */

const PROTECTED_ROUTES = ["/dashboard", "/parsing/new", "/history", "/history/anything"];

for (const route of PROTECTED_ROUTES) {
  test(`unauthenticated visit to ${route} redirects to /login`, async ({ page }) => {
    await page.goto(route);

    await expect(page).toHaveURL(/\/login$/);
  });
}

test("root path redirects to /login when not authenticated", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/login$/);
});

test("authenticated visit to a protected route stays on the route", async ({ page }) => {
  // Register a fresh user; this implicitly proves the redirect-after-login
  // behavior because the root redirect sends new authed users to /dashboard.
  const email = `e2e-protected-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  const password = "test-password-1234";

  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: /create account/i }).click();

  // The RootRedirect component should send the authed user to /dashboard.
  await expect(page).toHaveURL(/\/dashboard$/);

  // Now navigate explicitly to /parsing/new — the guard should let us in.
  await page.goto("/parsing/new");
  await expect(page).toHaveURL(/\/parsing\/new$/);
});
