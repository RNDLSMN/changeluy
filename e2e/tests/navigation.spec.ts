import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  test("should navigate between pages", async ({ page }) => {
    await page.goto("/");

    // Test navigation to Transactions page
    await page.getByRole("link", { name: "Transactions" }).click();
    await expect(page).toHaveURL("/transactions");
    await expect(page.getByText("Transaction History")).toBeVisible();

    // Test navigation to Reports page
    await page.getByRole("link", { name: "Reports" }).click();
    await expect(page).toHaveURL("/reports");
    await expect(page.getByText("Reports & Analytics")).toBeVisible();

    // Test navigation to Settings page
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL("/settings");
    await expect(page.getByText("System Settings")).toBeVisible();

    // Test navigation back to Home
    await page.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByText("CurrencyRatePro")).toBeVisible();
  });

  test("should display system status in header", async ({ page }) => {
    await page.goto("/");

    // Check if system status is displayed
    await expect(page.getByText("System Status")).toBeVisible();
    await expect(page.getByText(/Online|Offline/)).toBeVisible();
  });

  test("should show responsive navigation on mobile", async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    // Check if mobile navigation is visible
    await expect(page.getByRole("button", { name: /menu/i })).toBeVisible();
  });
});
