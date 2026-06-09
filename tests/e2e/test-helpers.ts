/**
 * Shared helpers for the Firebase Emulator Suite-backed E2E tests.
 *
 * Tests run against the local Auth + Firestore emulators; the Vite dev
 * server is started by the Playwright `webServer` block and is configured
 * to point at the emulators via `.env.emulator` (or a pre-seeded
 * `.env.local`).
 *
 * The helpers below assume a single Chromium project and per-test user
 * state — each test calls `freshEmulatorUser()` to register a unique
 * account, which keeps Auth Emulator state isolated between tests.
 */

import { expect, type Page, test } from "@playwright/test";

const TEST_USER_PREFIX = "e2e-";
const TEST_PASSWORD = "test-password-1234";

/**
 * Register a brand-new user through the Register form and wait for the
 * app to land on /dashboard. Returns the email used so individual tests
 * can refer to it.
 */
export async function registerFreshUser(
  page: Page,
  options: { email?: string } = {},
): Promise<string> {
  const email = options.email ?? uniqueEmail();
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel("Confirm password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  return email;
}

/**
 * Sign in as an existing user via the Login form. Caller is responsible
 * for ensuring the user already exists (typically by registering first
 * in the same test).
 */
export async function loginAs(
  page: Page,
  email: string,
  password: string = TEST_PASSWORD,
): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

/**
 * Sign out from the app via the user menu in the top header. The header
 * is part of the protected layout, so this only works once the user is
 * authenticated.
 */
export async function signOut(page: Page): Promise<void> {
  // Open the user dropdown in the header, then click the Sign out menu item.
  await page.getByRole("button", { name: /open user menu/i }).click();
  await page.getByRole("menuitem", { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/login$/);
}

/**
 * Generate a unique email address suitable for the Auth Emulator. The
 * timestamp keeps the value unique even when tests run in quick
 * succession.
 */
export function uniqueEmail(): string {
  return `${TEST_USER_PREFIX}${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}@example.test`;
}

export const SHARED_TEST_PASSWORD = TEST_PASSWORD;

/**
 * Wrap a test body in a `test.describe` block name to make Playwright
 * reports easier to scan.
 */
export const smokeSuite = test;
