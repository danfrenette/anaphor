# Individual reference pages

**Outcome:** Readers open Button at `/button`, navigate or search for it, and use
page-bound Controls and Code in the right context rail. Its settings survive tool
view changes and Reset restores defaults. The legacy `/#button` destination opens
the dedicated page.

**Entry points:** `/button`, the manual index, search, and `/#button`.

**Prerequisites:** Follow the production launch and browser setup in the feature
verification index. This public manual needs no account or seeded data.

**Drive:** Run `pnpm exec playwright test e2e/manual-pages.spec.ts --workers=2`.
Use Tone to select danger, switch to Code and back, and Reset. On mobile, open
Page tools, operate the same settings, close it and check focus return. Navigate
to Overview and search for Button. Check its breadcrumb and legacy destination.

**Assertions:** The page heading identifies Button, the right rail or dialog is
named Button tools, settings remain attached to Button, code offers copy actions,
and navigation/search resolve the dedicated URL. The mobile tools dialog and
navigation drawer remain separate. No additional icon sidebar is introduced.

**Evidence:** Record tested revision or dirty patch, browser projects, command and
results. Retain traces and screenshots under `test-results/` with the run receipt.

**Cleanup:** The Playwright harness owns and stops its production server. Retain
failure artifacts until their disposition is recorded.
