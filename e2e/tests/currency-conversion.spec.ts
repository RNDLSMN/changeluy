import { test, expect } from "@playwright/test";

test.describe("Currency Conversion", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should display currency converter form", async ({ page }) => {
    await expect(page.getByText("Currency Converter")).toBeVisible();
    await expect(page.getByLabel("From Currency")).toBeVisible();
    await expect(page.getByLabel("To Currency")).toBeVisible();
    await expect(page.getByLabel("Amount")).toBeVisible();
    await expect(page.getByRole("button", { name: "Convert" })).toBeVisible();
  });

  test("should perform currency conversion", async ({ page }) => {
    // Fill in the conversion form
    await page.getByLabel("From Currency").selectOption("USD");
    await page.getByLabel("To Currency").selectOption("IDR");
    await page.getByLabel("Amount").fill("100");

    // Click convert button
    await page.getByRole("button", { name: "Convert" }).click();

    // Wait for conversion result
    await expect(page.getByText("Conversion Result")).toBeVisible();
    await expect(page.getByText(/Final Amount/)).toBeVisible();
    await expect(page.getByText(/Rate Used/)).toBeVisible();
  });

  test("should display error for invalid conversion", async ({ page }) => {
    // Fill in invalid conversion (same currency)
    await page.getByLabel("From Currency").selectOption("USD");
    await page.getByLabel("To Currency").selectOption("USD");
    await page.getByLabel("Amount").fill("100");

    // Click convert button
    await page.getByRole("button", { name: "Convert" }).click();

    // Should show error message
    await expect(page.getByText(/Cannot convert same currency/)).toBeVisible();
  });

  test("should display current exchange rates", async ({ page }) => {
    await expect(page.getByText("Current Exchange Rates")).toBeVisible();

    // Check if rates are displayed
    await expect(page.getByText("USD")).toBeVisible();
    await expect(page.getByText("IDR")).toBeVisible();
    await expect(page.getByText("KHR")).toBeVisible();
    await expect(page.getByText("THB")).toBeVisible();
    await expect(page.getByText("USDT")).toBeVisible();
    await expect(page.getByText("VND")).toBeVisible();
  });
});
