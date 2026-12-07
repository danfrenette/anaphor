import type { Page } from "@playwright/test";

export function pageTools(page: Page, title: string) {
  return page.getByRole("complementary", { name: `${title} tools`, exact: true }).or(page.getByRole("dialog", { name: `${title} tools`, exact: true }));
}

export async function openPageTools(page: Page) {
  const trigger = page.locator('[data-slot="workspace-card-header"]').getByRole("button", { name: /^(Open|Close) page tools$/ });
  await page.locator("[data-app-shell]").waitFor({ state: "visible" });
  if (await trigger.getAttribute("aria-expanded") === "false") await trigger.click();
  await page.locator("[data-app-shell]").evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {}))));
  await page.getByRole("tablist", { name: "Component tools" }).getByRole("tab", { name: "Controls", exact: true }).click();
}

export async function closePageTools(page: Page) {
  const drawer = page.getByRole("dialog").filter({ has: page.getByRole("tablist", { name: "Component tools" }) });
  if (await drawer.isVisible()) {
    await drawer.getByRole("button", { name: "Close page tools", exact: true }).click();
    await drawer.waitFor({ state: "hidden" });
  }
}
