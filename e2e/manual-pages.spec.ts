import { expect, test } from "@playwright/test";

test("Button has a dedicated page with contextual controls and code", async ({ page, isMobile }) => {
  await page.goto("/button");
  await expect(page.getByRole("heading", { name: "Button", exact: true, level: 1 })).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Open page tools" }).click();
  const tools = page.getByRole(isMobile ? "dialog" : "complementary", { name: "Button tools" });
  await expect(tools).toBeVisible();
  await tools.getByRole("button", { name: "Tone", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "danger", exact: true }).click();
  await tools.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(tools.getByRole("button", { name: "Copy Usage" })).toBeVisible();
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
});
