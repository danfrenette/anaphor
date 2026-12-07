import type { Page } from "@playwright/test";

export function pageTools(page: Page, title: string) {
  return page.getByRole("complementary", { name: `${title} tools`, exact: true }).or(page.getByRole("dialog", { name: `${title} tools`, exact: true }));
}

export async function openPageTools(page: Page) {
  await page.locator("[data-app-shell]").waitFor({ state: "visible" });
  const tabs = page.getByRole("tablist", { name: "Component tools" });
  if (!await tabs.isVisible()) {
    const trigger = page.locator('[data-slot="workspace-card-header"]').getByRole("button", { name: /^(Open|Close) page tools$/ });
    if (await trigger.getAttribute("aria-expanded") === "false") await trigger.click();
  }
  await page.locator("[data-app-shell]").evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {}))));
  await tabs.getByRole("tab", { name: "Controls", exact: true }).click();
}

export async function closePageTools(page: Page) {
  const tools = page.getByRole("complementary").or(page.getByRole("dialog")).filter({ has: page.getByRole("tablist", { name: "Component tools" }) });
  if (await tools.isVisible()) await tools.getByRole("button", { name: "Close page tools", exact: true }).click();
  await page.locator("[data-app-shell]").evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {}))));
  await tools.waitFor({ state: "hidden" });
}
