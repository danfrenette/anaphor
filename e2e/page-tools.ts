import type { Page } from "@playwright/test";

export function pageTools(page: Page, title: string) {
  return page.getByRole("complementary", { name: `${title} tools`, exact: true }).or(page.getByRole("dialog", { name: `${title} tools`, exact: true }));
}

export async function openPageTools(page: Page) {
  const trigger = page.getByRole("button", { name: "Open page tools", exact: true });
  await page.locator("[data-app-shell]").waitFor({ state: "visible" });
  const drawer = page.getByRole("dialog").filter({ has: page.getByRole("tablist", { name: "Component tools" }) });
  if (await page.evaluate(() => matchMedia("(max-width: 63.999rem)").matches) && !await drawer.isVisible()) await trigger.click();
  await page.getByRole("tablist", { name: "Component tools" }).getByRole("tab", { name: "Controls", exact: true }).click();
}

export async function closePageTools(page: Page) {
  const drawer = page.getByRole("dialog").filter({ has: page.getByRole("tablist", { name: "Component tools" }) });
  if (await drawer.isVisible()) {
    await drawer.getByRole("button", { name: "Close page tools", exact: true }).click();
    await drawer.waitFor({ state: "hidden" });
  }
}
