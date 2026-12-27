import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const visibleResults = ".result:visible, .result-row:visible";

test("only offers a fix for a stray Excel tab", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("textbox");
  const batch = "AAA-1234\tBBB-2345\nCCC-3456\t";
  await input.fill(batch);
  await page.getByRole("button", { name: "Check identifiers" }).click();
  const rows = page.locator(visibleResults);
  await expect(
    rows.first().getByText(/Paste one identifier per line/),
  ).toBeVisible();
  await expect(
    rows.first().getByRole("button", { name: "Use suggested fix" }),
  ).toHaveCount(0);
  await expect(input).toHaveValue(batch);
  await rows.nth(1).getByRole("button", { name: "Use suggested fix" }).click();
  await expect(input).toHaveValue("AAA-1234\tBBB-2345\nCCC-3456");
});

test("shows one reason per invalid row", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("textbox")
    .fill("X6X013M120A3PT14415Z1\n" + "X".repeat(5000));
  await page.getByRole("button", { name: "Check identifiers" }).click();
  const reasons = page
    .locator("#results p:visible")
    .filter({ hasText: /^Position / });
  await expect(reasons).toHaveText([
    /Position 1.*Listing indicator/,
    /Position 22–5000.*Extra characters/,
  ]);
});

test("keyboard workflow, reference, filters, export and accessibility", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Check CINs and LLPINs in bulk" }),
  ).toBeVisible();
  await expect(
    page.getByText("Unofficial tool", { exact: true }),
  ).toBeVisible();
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
  await expect(page.locator(visibleResults)).toHaveCount(5);
  const table = page.getByRole("table", { name: "Decoded identifier results" });
  if (testInfo.project.name === "desktop") {
    await expect(table).toBeVisible();
    await expect(
      table.getByRole("columnheader", { name: "Company type" }),
    ).toBeVisible();
    await expect(
      table.getByRole("row").filter({ hasText: "U62013MH2023PTC411571" }),
    ).toContainText(
      /Valid.*Company.*Unlisted.*Maharashtra.*2023.*Private limited company/,
    );
    await expect(
      table.getByRole("row").filter({ hasText: "AAA-1111" }).first(),
    ).toContainText("Not encoded in LLPIN");
  } else {
    await expect(table).toHaveCount(0);
    await expect(page.locator(".result:visible").first()).toContainText(
      "Maharashtra",
    );
  }
  await page.getByRole("button", { name: "Invalid 1" }).click();
  await expect(
    page.locator(visibleResults).getByText("Position 7"),
  ).toBeVisible();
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
  await input.fill(Array(500).fill("ABC-0001").join("\n"));
  await page.getByRole("button", { name: "Check identifiers" }).click();
  await expect(page.locator(visibleResults)).toHaveCount(40);
  await expect(
    page.getByRole("button", { name: "All 500", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.locator(visibleResults).getByText("Line 41", { exact: true }),
  ).toBeVisible();
  await input.fill("a".repeat(500));
  await page.getByRole("button", { name: "Check identifiers" }).click();
  await expect(page.locator(visibleResults)).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("a CIN fits on one line at 375px, including on a duplicate row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const cin = "U62013MH2023PTC411571";
  await page.getByRole("textbox").fill(`${cin}\n${cin}`);
  await page.getByRole("button", { name: "Check identifiers" }).click();
  const duplicate = page.locator(".result").nth(1);
  await expect(duplicate.getByText("Duplicate", { exact: true })).toBeVisible();
  const identifiers = duplicate.locator("code").filter({ hasText: cin });
  await expect(identifiers).toHaveCount(2);
  for (const identifier of await identifiers.all()) {
    await expect(identifier).toBeVisible();
    const fits = await identifier.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const [first, ...rest] = Array.from(range.getClientRects());
      return Boolean(
        first &&
        rest.length === 0 &&
        first.left >= 0 &&
        first.right <= innerWidth,
      );
    });
    expect(fits).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
