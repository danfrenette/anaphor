import { expect, test } from "@playwright/test";

test("Button has a dedicated page with contextual controls and code", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (value: string) => { document.documentElement.dataset.copiedText = value; },
    } });
  });
  await page.goto("/button");
  await expect(page.getByRole("heading", { name: "Button", exact: true, level: 1 })).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Open page tools" }).click();
  const tools = page.getByRole(isMobile ? "dialog" : "complementary", { name: "Button tools" });
  await expect(tools).toBeVisible();
  await tools.getByRole("button", { name: "Tone", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "danger", exact: true }).click();
  const example = page.getByRole("group", { name: "Primary button example" });
  if (isMobile) await tools.getByRole("button", { name: "Close page tools" }).click();
  await expect(example.getByRole("button", { name: "Delete item", exact: true })).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Open page tools" }).click();
  await tools.getByRole("tab", { name: "Code", exact: true }).click();
  const usage = tools.getByLabel("Usage", { exact: true });
  await tools.getByRole("button", { name: "Copy Usage" }).click();
  await expect(tools.getByRole("status").filter({ hasText: "Copied to clipboard." })).toHaveCount(1);
  await expect(page.locator("html")).toHaveAttribute("data-copied-text", (await usage.textContent())!);
  await tools.getByRole("tab", { name: "Controls", exact: true }).click();
  await expect(tools.getByRole("button", { name: "Tone", exact: true })).toHaveText("danger");
  await tools.getByRole("button", { name: "Reset controls" }).click();
  await expect(tools.getByRole("button", { name: "Tone", exact: true })).toHaveText("accent");
  if (isMobile) {
    await tools.getByRole("button", { name: "Close page tools" }).click();
    await expect(page.getByRole("button", { name: "Open page tools" })).toBeFocused();
  } else {
    await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
    await expect(tools).toBeVisible();
  }
  await expect(page.getByRole("group", { name: "Primary button example" }).getByRole("button", { name: "Execute" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath("button-page.png") });
});

test("Button navigation, search, and legacy links reach its page", async ({ page, isMobile }) => {
  await page.goto("/#button");
  await expect(page).toHaveURL(/\/button$/);
  await expect(page.getByRole("navigation", { name: "Manual location" })).toContainText("Button");
  if (isMobile) await page.getByRole("button", { name: "Open sidebar", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Manual index" });
  await expect(navigation.getByRole("link", { name: "Button", exact: true })).toHaveAttribute("href", "/button");
  await navigation.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Anaphor", level: 1, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Search manual", exact: true }).last().click();
  await page.getByRole("combobox").fill("Button");
  await page.getByRole("option", { name: "Button", exact: true }).click();
  await expect(page).toHaveURL(/\/button$/);
  await expect(page.getByRole("heading", { name: "Button", level: 1, exact: true })).toBeVisible();
  const cardLink = page.getByRole("button", { name: "Explore Card", exact: true });
  await expect(cardLink).toHaveAttribute("href", "/#card");
  await cardLink.click();
  await expect(page).toHaveURL(/\/#card$/);
  await expect(page.getByRole("heading", { name: "Card", exact: true, level: 2 })).toBeVisible();
});
