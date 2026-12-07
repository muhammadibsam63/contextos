import { expect, test } from "@playwright/test";

test("homepage renders the brand", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /one context/i })).toBeVisible();
});

test("health endpoint is ok", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.status).toBe("ok");
  expect(body.database.connected).toBe(true);
});

test("unauthenticated /app redirects to login", async ({ page }) => {
  await page.goto("/app");
  await page.waitForURL(/\/login/);
  expect(page.url()).toContain("/login");
});

test("login page accepts credentials and reaches the workspace", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill("demo@contextos.local");
  await page.locator('input[name="password"]').fill("contextos-demo-2026");
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/\/app/);
  await expect(page).toHaveURL(/\/app/);
});