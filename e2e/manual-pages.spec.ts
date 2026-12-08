import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { closePageTools, openPageTools, pageTools } from "./page-tools";

test("references have individual pages and an independent expanding-surface example", async ({ page }) => {
  for (const [path, title] of [["/color", "Color"], ["/input", "Input"], ["/card", "Card"], ["/morph-surface", "Morph surface"]]) {
    await page.goto(path!);
    await expect(page.getByRole("heading", { name: title, exact: true, level: 1 })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Manual location" })).toContainText(title!);
    await page.screenshot({ path: test.info().outputPath(`${path!.slice(1)}-page.png`) });
  }
});

test("Button has a dedicated page with contextual controls and code", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (value: string) => { document.documentElement.dataset.copiedText = value; },
    } });
  });
  await page.goto("/button");
  await expect(page.getByRole("heading", { name: "Button", exact: true, level: 1 })).toBeVisible();
  await page.locator('[data-slot="workspace-top-bar"]').getByRole("button", { name: "Open page tools" }).click();
  const tools = page.getByRole(isMobile ? "dialog" : "complementary", { name: "Button tools" });
  await expect(tools).toBeVisible();
  await tools.getByRole("button", { name: "Tone", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "danger", exact: true }).click();
  const example = page.getByRole("group", { name: "Primary button example" });
  if (isMobile) await page.getByRole("button", { name: "Close page tools" }).click();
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
    await page.getByRole("button", { name: "Close page tools" }).click();
    await expect(page.getByRole("button", { name: "Open page tools" })).toBeFocused();
  } else {
    await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
    await expect(tools).toBeVisible();
    await expect(page.locator('[data-app-shell] [data-slot="sidebar"]')).toBeHidden();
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
  await expect(cardLink).toHaveAttribute("href", "/card");
  await cardLink.click();
  await expect(page).toHaveURL(/\/card$/);
  await expect(page.getByRole("heading", { name: "Card", exact: true, level: 1 })).toBeVisible();
});

test("individual reference examples retain a readable heading hierarchy", async ({ page }) => {
  for (const path of ["/input", "/card", "/button"]) {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).include("#content").withRules(["heading-order"]).analyze()).violations).toEqual([]);
  }
});

for (const path of ["/color", "/breadcrumb"]) {
  test(`${path} reference retains a readable heading hierarchy`, async ({ page }) => {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).include("#content").withRules(["heading-order"]).analyze()).violations).toEqual([]);
  });
}

for (const [state, title] of [["Records", "Studio projects"], ["Empty", "No projects yet"], ["Error", "Projects couldn’t load"]]) {
  test(`Advanced data table retains a readable heading hierarchy in ${state} state`, async ({ page }) => {
    await page.goto("/data-table");
    await page.getByRole("tab", { name: "Advanced", exact: true }).click();
    if (state !== "Records") {
      await openPageTools(page);
      await pageTools(page, "Data table").getByRole("button", { name: "Preview state", exact: true }).click();
      await page.getByRole("menuitemradio", { name: state, exact: true }).click();
      await closePageTools(page);
    }
    await expect(page.getByRole("group", { name: "Data table preview", exact: true }).getByRole("heading", { name: title, exact: true })).toBeVisible();
    expect((await new AxeBuilder({ page }).include("#content").withRules(["heading-order"]).analyze()).violations).toEqual([]);
  });
}

test("every index destination loads its own reference and retains legacy compatibility", async ({ page, isMobile }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Open sidebar", exact: true }).click();
  const references = await page.getByRole("navigation", { name: "Manual index" }).getByRole("link").evaluateAll(links => links.map(link => ({ title: link.textContent!.trim(), path: link.getAttribute("href")! })).filter(link => !link.path.startsWith("/#")));
  for (const { title, path } of references) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Manual location" })).toContainText(title);
    await page.goto(`/#${path.slice(1)}`);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
  }
});

test("route navigation retains history, no-controls context, and overview anchors", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.locator("article section[id], article header[id]")).toHaveCount(2);
  if (isMobile) await page.getByRole("button", { name: "Open sidebar", exact: true }).click();
  await page.getByRole("navigation", { name: "Manual index" }).getByRole("link", { name: "Color", exact: true }).click();
  if (await page.getByRole("button", { name: "Open page tools", exact: true }).isVisible()) await page.getByRole("button", { name: "Open page tools", exact: true }).click();
  await expect(pageTools(page, "Color").getByRole("tab", { name: "Controls", exact: true })).toBeDisabled();
  await expect(pageTools(page, "Color").getByRole("tab", { name: "Code", exact: true })).toHaveAttribute("aria-selected", "true");
  if (isMobile) await page.getByRole("button", { name: "Close page tools" }).click();
  await page.getByRole("button", { name: "Search manual", exact: true }).last().click();
  await page.getByRole("combobox").fill("Input");
  await page.getByRole("option", { name: "Input", exact: true }).click();
  await expect(page).toHaveURL(/\/input$/);
  await page.locator("#input").getByRole("heading", { name: "Playground", exact: true }).scrollIntoViewIfNeeded();
  if (await page.getByRole("button", { name: "Open page tools", exact: true }).isVisible()) await page.getByRole("button", { name: "Open page tools", exact: true }).click();
  await expect(page.getByRole(isMobile ? "dialog" : "complementary", { name: "Input tools" })).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Close page tools" }).click();
  await page.goBack();
  await expect(page).toHaveURL(/\/color$/);
  await expect(page.getByRole("navigation", { name: "Manual location" })).toContainText("Color");
  await page.goForward();
  await expect(page).toHaveURL(/\/input$/);
  await expect(page.getByRole("heading", { name: "Input", level: 1, exact: true })).toBeVisible();
  await page.goto("/#principles");
  await expect(page).toHaveURL(/\/#principles$/);
  await expect(page.getByRole("navigation", { name: "Manual location" })).toContainText("Overview");
});


test("page tools close and reopen without losing settings or reserving desktop space", async ({ page, isMobile }) => {
  await page.goto("/button");
  await expect(pageTools(page, "Button")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open page tools", exact: true })).toHaveAttribute("aria-expanded", "false");
  await openPageTools(page);
  const tools = pageTools(page, "Button");
  await tools.getByRole("button", { name: "Tone", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "danger", exact: true }).click();
  const before = await page.locator('[data-slot="workspace-card"]').boundingBox();
  await page.getByRole("button", { name: "Close page tools", exact: true }).click();
  await expect(tools).toBeHidden();
  const trigger = page.getByRole("button", { name: "Open page tools", exact: true });
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  if (!isMobile) {
    await expect.poll(async () => (await page.locator('[data-slot="workspace-card"]').boundingBox())!.width).toBeGreaterThan(before!.width + 250);
    const after = await page.locator('[data-slot="workspace-card"]').boundingBox();
    expect(after!.width).toBeGreaterThan(before!.width + 250);
  }
  await trigger.click();
  await expect(tools.getByRole("button", { name: "Tone", exact: true })).toHaveText("danger");
  await tools.getByRole("tab", { name: "Code", exact: true }).click();
  for (const name of ["Usage", "Install"]) {
    await expect(tools.getByLabel(name, { exact: true }).locator("code")).toHaveCSS("font-family", /OpenMono/);
  }
  if (!isMobile) {
    await page.locator('[data-slot="workspace-top-bar"]').getByRole("button", { name: "Close page tools" }).click();
    await expect(tools).toBeHidden();
    await page.getByRole("button", { name: "Open page tools", exact: true }).click();
    await expect(tools.getByRole("tab", { name: "Code", exact: true })).toHaveAttribute("aria-selected", "true");
  }
  await page.screenshot({ path: test.info().outputPath("page-tools-toggle.png") });
});


test("page tools mirror sidebar motion and keep keyboard and reduced motion immediate", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/button");
  const shell = page.locator("[data-app-shell]");
  const panel = page.locator("[data-page-tools-desktop]");
  const trigger = page.locator('[data-slot="workspace-top-bar"]').getByRole("button", { name: "Open page tools" });
  await expect(panel).toBeHidden();
  const left = page.getByRole("button", { name: "Collapse sidebar", exact: true });
  expect(await trigger.locator("svg path").evaluateAll(paths => paths.map(path => path.getAttribute("d")))).toEqual(await left.locator("svg path").evaluateAll(paths => paths.map(path => path.getAttribute("d"))));
  await trigger.click();
  const timing = await shell.evaluate(element => ({
    duration: getComputedStyle(element).transitionDuration,
    expected: getComputedStyle(element.querySelector('[data-slot="sidebar-provider"]')!).getPropertyValue("--anaphor-sidebar-duration").trim(),
  }));
  expect(parseFloat(timing.duration) * 1000).toBe(parseFloat(timing.expected) * (timing.expected.endsWith("ms") ? 1 : 1000));
  await expect(panel).toBeVisible();
  await page.getByRole("button", { name: "Close page tools" }).click();
  await expect(panel).toHaveAttribute("inert", "");
  await expect(trigger).toBeFocused();
  await expect(panel).toBeHidden();
  await trigger.press("Enter");
  await expect(panel).toBeVisible();
  await expect(shell).toHaveCSS("transition-duration", "0s");
  await page.getByRole("button", { name: "Close page tools" }).press("Enter");
  await expect(panel).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await expect(panel).toBeVisible();
  await expect(shell).toHaveCSS("transition-property", "none");
  await page.screenshot({ path: test.info().outputPath("sidebar-tools-open.png") });
});


test("pointer rail motion reverses from its current geometry", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    new MutationObserver(records => {
      if (!records.some(record => record.attributeName === "data-page-tools-open")) return;
      const shell = document.querySelector("[data-app-shell]");
      if (!shell) return;
      const panel = shell.querySelector("[data-page-tools-desktop]");
      for (const animation of [...shell.getAnimations(), ...(panel?.getAnimations() ?? [])]) {
        if (!(animation instanceof CSSTransition) || !["grid-template-columns", "visibility"].includes(animation.transitionProperty)) continue;
        animation.pause();
        animation.currentTime = 0;
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-page-tools-open"] });
  });
  await page.goto("/button");
  const shell = page.locator("[data-app-shell]");
  const panel = page.locator("[data-page-tools-desktop]");
  const header = page.locator('[data-slot="workspace-top-bar"]');
  const sample = (progress: number) => shell.evaluate((element, fraction) => {
    const transition = element.getAnimations().find(animation => animation instanceof CSSTransition && animation.transitionProperty === "grid-template-columns");
    if (!transition) throw new Error("Expected a running tools-track transition");
    transition.pause();
    transition.currentTime = Number(transition.effect!.getTiming().duration) * fraction;
    const panel = element.querySelector("[data-page-tools-desktop]")!;
    for (const animation of panel.getAnimations()) {
      if (!(animation instanceof CSSTransition) || animation.transitionProperty !== "visibility") continue;
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) * fraction;
      if (fraction === 1) animation.finish();
    }
    const geometry = {
      track: parseFloat(getComputedStyle(element).gridTemplateColumns.split(" ").at(-1)!),
      card: element.querySelector('[data-slot="workspace-card"]')!.getBoundingClientRect().width,
      visibility: getComputedStyle(panel).visibility,
    };
    if (fraction === 1) transition.finish();
    return geometry;
  }, progress);
  await header.getByRole("button", { name: "Open page tools" }).click();
  const opening = await sample(0.5);
  expect(opening.track).toBeGreaterThan(0);
  expect(opening.track).toBeLessThan(320);
  expect(opening.visibility).toBe("visible");

  await header.getByRole("button", { name: "Close page tools" }).click({ force: true });
  const retargeted = await sample(0);
  expect(retargeted.track).toBeCloseTo(opening.track, 0);
  expect(retargeted.card).toBeCloseTo(opening.card, 0);
  const closing = await sample(0.5);
  expect(closing.track).toBeGreaterThan(0);
  expect(closing.track).toBeLessThan(opening.track);
  expect(closing.card).toBeGreaterThan(opening.card);
  expect(closing.visibility).toBe("visible");
  await expect(panel).toHaveAttribute("inert", "");

  await header.getByRole("button", { name: "Open page tools" }).click({ force: true });
  const reopened = await sample(0);
  expect(reopened.track).toBeCloseTo(closing.track, 0);
  expect(reopened.card).toBeCloseTo(closing.card, 0);
  const reopening = await sample(0.5);
  expect(reopening.track).toBeGreaterThan(closing.track);
  expect(reopening.track).toBeLessThan(320);
  expect(reopening.card).toBeLessThan(closing.card);
  expect((await sample(1)).track).toBeCloseTo(320, 0);
  await expect(panel).toBeVisible();
  await header.getByRole("button", { name: "Close page tools" }).press("Enter");
  await expect(panel).toBeHidden();
  await page.screenshot({ path: test.info().outputPath("sidebar-tools-closed.png") });
});

test("closed navigation releases its track independently of page tools", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/button");
  const shell = page.locator("[data-app-shell]");
  const panel = page.locator("[data-page-tools-desktop]");
  const header = page.locator('[data-slot="workspace-top-bar"]');
  const tracks = () => shell.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(" ").map(parseFloat));
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).press("Enter");
  expect((await tracks())[0]).toBe(0);
  expect((await tracks())[2]).toBe(0);
  const closedCard = await page.locator('[data-slot="workspace-card"]').boundingBox();
  await header.getByRole("button", { name: "Open page tools" }).press("Enter");
  await expect(panel).toBeVisible();
  const openedTracks = await tracks();
  expect(openedTracks[0]).toBe(0);
  expect(openedTracks[2]).toBe(320);
  const openCard = await page.locator('[data-slot="workspace-card"]').boundingBox();
  expect(closedCard!.width - openCard!.width).toBeCloseTo(320, 0);
  await header.getByRole("button", { name: "Close page tools" }).press("Enter");
  await expect(panel).toBeHidden();
  expect((await tracks())[0]).toBe(0);
  expect((await tracks())[2]).toBe(0);
});


test("page tools toggle mirrors navigation in the top bar", async ({ page, isMobile }) => {
  await page.goto("/button");
  const topBar = page.locator('[data-slot="workspace-top-bar"]');
  const tools = topBar.getByRole("button", { name: "Open page tools", exact: true });
  const navigation = topBar.getByRole("button", { name: isMobile ? "Open sidebar" : "Collapse sidebar", exact: true });
  await expect(tools).toBeVisible();
  await expect(navigation).toBeVisible();
  const right = (await tools.boundingBox())!;
  const left = (await navigation.boundingBox())!;
  const title = (await topBar.getByRole("tab", { name: "Reference manual" }).boundingBox())!;
  expect(right.y + right.height / 2).toBeCloseTo(left.y + left.height / 2, 0);
  expect(right.x).toBeGreaterThanOrEqual(title.x + title.width);
  expect(right.x).toBeGreaterThan(left.x + left.width);
  expect(right.width).toBe(left.width);
  expect(right.height).toBe(left.height);
  expect(right.width).toBe(isMobile ? 44 : 36);
  expect(right.x + right.width).toBeCloseTo((await topBar.boundingBox())!.width - left.x, 0);
  await tools.press("Enter");
  const panel = pageTools(page, "Button");
  await expect(panel).toBeVisible();
  await expect(page.getByRole("button", { name: "Close page tools", exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "Close page tools", exact: true }).press("Enter");
  await expect(panel).toBeHidden();
  await expect(tools).toBeFocused();
});

test("right navigation and page tools remain separate after fixture navigation", async ({ page, isMobile }) => {
  test.skip(isMobile, "Concurrent trailing navigation and tools toggles are desktop controls");
  await page.goto("/sidebar-fixture");
  await page.getByRole("group", { name: "Sidebar placement" }).getByRole("button", { name: "Right", exact: true }).click();
  await page.getByRole("navigation", { name: "Manual index" }).getByRole("link", { name: "Button", exact: true }).click();
  await expect(page).toHaveURL(/\/button$/);
  await expect(page.locator('[data-slot="sidebar-provider"]')).toHaveAttribute("data-side", "right");

  const topBar = page.locator('[data-slot="workspace-top-bar"]');
  const navigation = topBar.getByRole("button", { name: "Collapse sidebar", exact: true });
  const tools = topBar.getByRole("button", { name: "Open page tools", exact: true });
  const sidebar = page.getByRole("complementary", { name: "Component manual navigation" });
  const panel = pageTools(page, "Button");
  const expectSeparatedControls = async () => {
    const navigationBox = (await topBar.getByRole("button", { name: /^(Collapse|Open) sidebar$/ }).boundingBox())!;
    const toolsBox = (await topBar.getByRole("button", { name: /^(Close|Open) page tools$/ }).boundingBox())!;
    const title = (await topBar.getByRole("tab", { name: "Reference manual", exact: true }).boundingBox())!;
    expect(navigationBox.x).toBeGreaterThanOrEqual(title.x + title.width);
    expect(toolsBox.x).toBeGreaterThan(navigationBox.x + navigationBox.width);
    expect(toolsBox.y + toolsBox.height / 2).toBeCloseTo(navigationBox.y + navigationBox.height / 2, 0);
  };
  await expectSeparatedControls();
  await expect(panel).toBeHidden();
  await navigation.click();
  await expect(sidebar).toBeHidden();
  await expect(panel).toBeHidden();
  await topBar.getByRole("button", { name: "Open sidebar", exact: true }).click();
  await expect(sidebar).toBeVisible();
  await tools.click();
  await expect(panel).toBeVisible();
  await expect(sidebar).toBeVisible();
  await expectSeparatedControls();
  await navigation.click();
  await expect(sidebar).toBeHidden();
  await expect(panel).toBeVisible();
  await topBar.getByRole("button", { name: "Close page tools", exact: true }).click();
  await expect(panel).toBeHidden();
  await expect(sidebar).toBeHidden();
});


test("top bar rail toggles share resting and hover treatment in both themes", async ({ page, isMobile }) => {
  test.skip(isMobile, "Hover treatment requires a fine pointer");
  const bar = page.locator('[data-slot="workspace-top-bar"]');
  const left = bar.getByRole("button", { name: "Collapse sidebar", exact: true });
  const right = bar.getByRole("button", { name: "Open page tools", exact: true });
  const appearance = (element: Element) => {
    const style = getComputedStyle(element);
    return { color: style.color, background: style.backgroundColor, radius: style.borderRadius, padding: style.padding, duration: style.transitionDuration, easing: style.transitionTimingFunction };
  };
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/button");
    await expect(left).toBeVisible();
    await expect(right).toBeVisible();
    expect(await right.evaluate(appearance)).toEqual(await left.evaluate(appearance));
    await left.hover();
    await expect(left).toHaveCSS("color", await page.locator("[data-app-shell]").evaluate(element => getComputedStyle(element).color));
    const hovered = await left.evaluate(appearance);
    await right.hover();
    await expect(right).toHaveCSS("background-color", hovered.background);
    await expect(right).toHaveCSS("color", hovered.color);
    expect(await right.evaluate(appearance)).toEqual(hovered);
  }
});
