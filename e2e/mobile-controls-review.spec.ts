import { openPageTools } from "./page-tools";
import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 320, height: 720 }, { width: 640, height: 720 }, { width: 667, height: 320 }]) {
  test(`page tools keep their heading and controls reachable at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/input");
    const trigger = page.getByRole("button", { name: "Open page tools" });
    await trigger.click();
    const tools = page.getByRole("dialog", { name: "Input tools" });
    const box = (await tools.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeCloseTo(viewport.width, 1);
    expect(box.height).toBe(viewport.height);
    const close = tools.getByRole("button", { name: "Close page tools" });
    const closeBefore = (await close.boundingBox())!;
    const reset = tools.getByRole("button", { name: "Reset controls" });
    await reset.scrollIntoViewIfNeeded();
    await expect(reset).toBeInViewport();
    await expect(close).toBeInViewport();
    expect((await close.boundingBox())!.y).toBeCloseTo(closeBefore.y, 1);
    expect(await tools.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    await reset.focus();
    await reset.press("Escape");
    await expect(tools).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test("narrow code keeps horizontal scrolling inside the drawer", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/card");
  const trigger = page.getByRole("button", { name: "Open page tools" });
  await trigger.press("Enter");
  const tools = page.getByRole("dialog", { name: "Card tools" });
  const code = tools.getByRole("tab", { name: "Code", exact: true });
  await code.press("Enter");
  const install = tools.getByLabel("Install", { exact: true });
  await install.scrollIntoViewIfNeeded();
  const scroll = await install.evaluate(element => {
    element.scrollLeft = element.scrollWidth;
    return { left: element.scrollLeft, width: element.clientWidth, scrollWidth: element.scrollWidth };
  });
  expect(scroll.scrollWidth).toBeGreaterThan(scroll.width);
  expect(scroll.left).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(tools.getByRole("button", { name: "Close page tools" })).toBeInViewport();
  await expect(code).toBeInViewport();
  await install.press("Escape");
  await expect(tools).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("desktop page tools stay in their context track through tool view changes", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/input");
  await openPageTools(page);
  const tools = page.getByRole("complementary", { name: "Input tools" });
  await expect(tools).toHaveCSS("width", "320px");
  const before = await tools.boundingBox();
  await tools.getByRole("tab", { name: "Code", exact: true }).click();
  expect(await tools.boundingBox()).toEqual(before);
  await expect(tools.getByRole("button", { name: "Copy Install" })).toBeVisible();
});
