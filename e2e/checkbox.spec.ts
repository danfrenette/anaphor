import { openPageTools, closePageTools } from "./page-tools";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("required choice can be selected without showing premature errors", async ({ page }) => {
  await page.goto("/checkbox");
  const checkbox = page.getByRole("checkbox", { name: "I agree to the example terms" });
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await checkbox.press("Tab");
  await expect(checkbox).not.toHaveAttribute("aria-invalid", "true");
});

test("mixed selection becomes checked and follows individual choices", async ({ page }) => {
  await page.goto("/checkbox");
  const all = page.getByRole("checkbox", { name: "Select all" });
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await all.press("Space");
  await expect(all).toBeChecked();
  for (const name of ["Product updates", "Design notes", "Community events"]) {
    await expect(page.getByRole("checkbox", { name })).toBeChecked();
  }
  await page.getByRole("checkbox", { name: "Design notes" }).uncheck();
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await all.check();
  await all.uncheck();
  await expect(page.getByRole("checkbox", { name: "Product updates" })).not.toBeChecked();
});

test("related choices can be painted in either direction and still work by keyboard", async ({ page }) => {
  await page.goto("/checkbox");
  const product = page.getByRole("checkbox", { name: "Product updates" });
  const design = page.getByRole("checkbox", { name: "Design notes" });
  const community = page.getByRole("checkbox", { name: "Community events" });
  const drag = async (from: typeof product, to: typeof product) => {
    await community.scrollIntoViewIfNeeded();
    const start = (await from.boundingBox())!;
    const end = (await to.boundingBox())!;
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
    await page.mouse.up();
  };

  await product.uncheck();
  await drag(product, community);
  await expect(product).toBeChecked();
  await expect(design).toBeChecked();
  await expect(community).toBeChecked();
  await drag(community, product);
  await expect(product).not.toBeChecked();
  await expect(design).not.toBeChecked();
  await expect(community).not.toBeChecked();
  await design.focus();
  await design.press("Space");
  await expect(design).toBeChecked();
});

test("touch taps select individual choices without taking over scrolling", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/checkbox");
  const design = page.getByRole("checkbox", { name: "Design notes" });
  await design.scrollIntoViewIfNeeded();
  const box = (await design.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(design).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Community events" })).not.toBeChecked();
  await expect(design.locator('xpath=ancestor::*[@data-slot="field-group"]')).not.toHaveCSS("touch-action", "none");
});

test("checkbox controls reset and both themes are accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/checkbox");
  await openPageTools(page);
  const checkbox = page.getByRole("checkbox", { name: "Keep me updated" });
  const panel = page.getByRole("checkbox", { name: "Indeterminate", exact: true });
  await panel.check();
  await closePageTools(page);
  await expect(checkbox).toHaveAttribute("aria-checked", "mixed");
  await openPageTools(page);
  await page.getByRole("button", { name: "Reset controls" }).click();
  await closePageTools(page);
  await expect(checkbox).not.toBeChecked();
  await closePageTools(page);
  for (const dark of [false, true]) {
    await page.locator("html").evaluate((element, value) => element.classList.toggle("dark", value), dark);
    const accessibility = await new AxeBuilder({ page }).include("#checkbox").withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(accessibility.violations).toEqual([]);
  }
  expect(await checkbox.locator("..").evaluate((element) => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(32);
});

test("selection is immediate and fixed-size for pointer, keyboard, and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/checkbox");
  const checkbox = page.getByRole("checkbox", { name: "Keep me updated" });
  await checkbox.scrollIntoViewIfNeeded();
  await checkbox.check();
  const indicator = checkbox.locator('[data-slot="checkbox-indicator"]');
  await expect(indicator).toHaveCSS("animation-name", "none");
  await expect(indicator).toHaveCSS("transition-duration", "0s");
  await expect(indicator).toHaveCSS("opacity", "1");
  expect(await checkbox.evaluate(element => element.getBoundingClientRect().width)).toBe(20);
  await checkbox.focus();
  await checkbox.press("Space");
  await expect(indicator).toHaveCSS("opacity", "0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await checkbox.check();
  await expect(indicator).toHaveCSS("transition-duration", "0s");
  await expect(indicator).toHaveCSS("animation-name", "none");
  await expect(indicator).toHaveCSS("opacity", "1");
});

test("the gap between checkbox and label is clickable", async ({ page }) => {
  await page.goto("/checkbox");
  const checkbox = page.getByRole("checkbox", { name: "Keep me updated" });
  await checkbox.scrollIntoViewIfNeeded();
  const box = (await checkbox.boundingBox())!;
  await page.mouse.click(box.x + box.width + 6, box.y + box.height / 2);
  await expect(checkbox).toBeChecked();
});

test("checkbox has a 44px hit area without changing its visual size", async ({ page }) => {
  await page.goto("/checkbox");
  const checkbox = page.getByRole("checkbox", { name: "Keep me updated" });
  await checkbox.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const hit = await checkbox.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const points: [number, number][] = [
      [box.x - 10, box.y + 10],
      [box.x + 10, box.y - 10],
      [box.x + 10, box.y + 30],
    ];
    return {
      width: box.width,
      height: box.height,
      edges: points.map(([x, y]) => document.elementFromPoint(x, y)?.getAttribute("data-slot")),
    };
  });
  expect(hit).toEqual({ width: 20, height: 20, edges: ["checkbox", "checkbox", "checkbox"] });
  const box = (await checkbox.boundingBox())!;
  await page.mouse.click(box.x - 10, box.y + 10);
  await expect(checkbox).toBeChecked();
});

test("checkbox marks and boundaries meet non-text contrast in both themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/checkbox");
  for (const theme of ["light", "dark"]) {
    await page.locator("html").evaluate((element, dark) => element.classList.toggle("dark", dark), theme === "dark");
    const states = page.getByRole("group", { name: "Checkbox states" });
    const ratios = await states.evaluate((element) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      const luminance = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = Array.from(context.getImageData(0, 0, 1, 1).data).map((channel) => {
          const value = channel / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return r * 0.2126 + g * 0.7152 + b * 0.0722;
      };
      const contrast = (a: string, b: string) => {
        const first = luminance(a), second = luminance(b);
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
      };
      const indicator = element.querySelector('[data-checked] [data-slot="checkbox-indicator"]');
      const unchecked = element.querySelector('[data-slot="checkbox"][data-unchecked]');
      if (!indicator || !unchecked) throw new Error("Missing checkbox examples");
      const fill = getComputedStyle(indicator);
      const surface = getComputedStyle(element).backgroundColor;
      return [contrast(fill.color, fill.backgroundColor), contrast(fill.backgroundColor, surface), contrast(getComputedStyle(unchecked).borderColor, surface)];
    });
    for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(3);
  }
});


test("checkbox catalog groups examples and exposes keyboard-accessible code", async ({ page }) => {
  await page.goto("/checkbox");
  const section = page.locator("#checkbox");
  for (const name of ["States", "Supporting text", "Related choices", "Required choice", "Playground"]) {
    await expect(section.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  const states = section.getByRole("group", { name: "Checkbox states" });
  await expect(states.getByRole("checkbox", { name: "Mixed", exact: true })).toHaveAttribute("aria-checked", "mixed");
  await expect(states.getByRole("checkbox", { name: "Unavailable", exact: true })).toBeDisabled();
  const readOnly = states.getByRole("checkbox", { name: "Read only", exact: true });
  await readOnly.press("Space");
  await expect(readOnly).toBeChecked();
  const example = section.getByRole("region", { name: "Related choices", exact: true });
  const trigger = example.getByRole("button", { name: "Show related choices code" });
  await trigger.focus();
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(example.getByLabel("Related choices code", { exact: true })).toBeVisible();
  expect(await section.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});


test("checkbox label colors follow selection and availability in both themes", async ({ page }) => {
  await page.goto("/checkbox");
  const states = page.getByRole("group", { name: "Checkbox states" });
  const labelColor = (name: string) => states.getByText(name, { exact: true }).evaluate(el => getComputedStyle(el).color);
  for (const theme of ["light", "dark"] as const) {
    const themeButton = page.getByRole("button", { name: `Switch to ${theme} theme` });
    if (await themeButton.count()) await themeButton.click();
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition");
    const unchecked = await labelColor("Unchecked");
    const checked = await labelColor("Checked");
    const disabled = await labelColor("Unavailable");
    expect(unchecked).not.toBe(checked);
    expect(disabled).not.toBe(checked);
    expect(disabled).not.toBe(unchecked);
    expect(await labelColor("Mixed")).toBe(checked);
    expect(await labelColor("Read only")).toBe(checked);
    await states.getByRole("checkbox", { name: "Unchecked", exact: true }).check();
    expect(await labelColor("Unchecked")).toBe(checked);
    await states.getByRole("checkbox", { name: "Unchecked", exact: true }).uncheck();
    expect(await labelColor("Unchecked")).toBe(unchecked);
    const supporting = page.locator("#checkbox").getByRole("region", { name: "Supporting text" });
    const label = supporting.getByText("Include a plain-text version", { exact: true });
    expect(await label.evaluate(el => getComputedStyle(el).color)).toBe(checked);
    await supporting.getByRole("checkbox").uncheck();
    expect(await label.evaluate(el => getComputedStyle(el).color)).toBe(unchecked);
    await supporting.getByRole("checkbox").check();
  }
});
