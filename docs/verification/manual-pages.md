# Individual reference pages

**Outcome:** Every foundation/component opens on its own route, with the existing
left index and page-bound Controls/Code rail. Overview retains Purpose and
Principles. Playground settings and Reset belong to their examples; switching
Controls/Code preserves settings. Pages without controls disable that tab and show Code.

**Entry points:** The manual index and search; direct reference URLs; recognized
legacy root hashes, including `/#color`, `/#input`, and `/#card`. Purpose and
Principles hashes remain on Overview. Existing dedicated URLs remain valid.

**Prerequisites:** Use the production Playwright harness and browser setup in the
verification index. No account or seeded data is needed.

**Drive:** Run `pnpm exec playwright test e2e/manual-pages.spec.ts e2e/manual-index-review.spec.ts e2e/playground.spec.ts e2e/mobile-controls-review.spec.ts --workers=2`.
Navigate/search between pages and use Back/Forward. Open long references and scroll:
page tools keep the route's context. Change settings, switch to Code, copy Usage,
switch back, and Reset. Verify the tools rail starts closed after a fresh load and uses the mirrored
sidebar icon in the trailing top bar, aligned with the navigation toggle and clear of the title at 320px. Confirm matching toggle size, edge spacing and hover treatment in both themes, with 44px touch targets. Desktop has one tools toggle in the top bar; the modal drawer retains its close action. Pointer toggles share the navigation rail’s timing/easing; keyboard
and reduced-motion changes settle immediately. Close/reopen page tools and check retained settings, focus return and reclaimed
desktop reading space. Check the independent mobile drawer. Verify that Usage
and Install code glyphs compute to OpenMono.
Open `/morph-surface` and operate the independent example actions.

**Assertions:** Each reference has its own heading, breadcrumb and index link.
Mobile index and page tools use independent drawers. The Code panel provides
copyable snippets. No floating Manual tools or viewport-selected reference remains.
MorphSurface preserves reveal geometry, bottom anchoring, identity across views,
roving tab focus, Escape/outside dismissal, inert closed content and reduced motion.
Reveal surface, Expanding panel, and Unfold surface remain naming candidates;
the public API remains MorphSurface.

Component-only screenshots normalize documentation chrome through
`prepareContentSnapshot`; page-level screenshots and reflow assertions retain the
actual two-rail layout.

**Evidence:** Record baseline/dirty patch, command, projects and results. Keep
traces and screenshots under `test-results/` with the run receipt.

**Cleanup:** Await the Playwright harness and its owned production server. Keep
failure artifacts until their disposition is recorded.
