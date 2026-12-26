import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("keyboard workflow, reference, filters, export and accessibility", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to input")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox")).toBeFocused();
  await page.getByRole("button", { name: "Check identifiers" }).click();
  await expect(
    page.getByText("Enter at least one identifier.", { exact: true }).last(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.keyboard.press("Control+Enter");
  await expect(page.locator("details")).toHaveCount(5);
  await page.getByRole("button", { name: "Invalid 1" }).click();
  await page.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Position 7")).toBeVisible();
  await page.getByRole("button", { name: "LLPIN", exact: true }).click();
  await expect(page.getByText("Numeric suffix")).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toBe("identifier-results.csv");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.getByText("No results yet")).toBeVisible();
  expect(errors).toEqual([]);
});
test("large batch pagination and stale results", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("textbox");
  await input.fill(Array(1000).fill("ABC-0001").join("\n"));
  await page.getByRole("button", { name: "Check identifiers" }).click();
  await expect(page.locator("details")).toHaveCount(40);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Line 41", { exact: true })).toBeVisible();
  await input.fill("a".repeat(500));
  await page.getByRole("button", { name: "Check identifiers" }).click();
  await expect(page.locator("details")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
