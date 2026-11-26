# Responsive and cross-browser support

Objective: the site looks good on mobile and tablets and everything it uses works in the main browsers.
Branch: `feat/pre-launch-fixes` · Delivery: local branch, no remote (PR slicing not applicable) · Tests: Vitest (`npm test`), Playwright (`npm run test:e2e`, Chromium only — WebKit and Firefox are not installed).

## Specs

- **S1** — "pues que emule las dimensiones de ese omov il con los que usa playright y listo". The mobile e2e project emulates the iPhone 13 profile (viewport, scale, touch, user agent) rendered with Chromium. Assumption: a tablet project (iPad profile, Chromium) is added the same way so tablets are covered too.
- **S2** — "hay qu epreparar al pagina para que se vea bien en moovil y tablets". Fix the defects found by the 2026-11-26 responsive audit at 320–1280px:
  - undefined `--space-5` / `--space-10` tokens zeroing spacing;
  - the mobile drawer clipping links on landscape phones, without bringing back a scrollbar in portrait;
  - the JS (`< 900`) vs CSS (`max-width: 900px`) breakpoint mismatch; the menu must also close with Escape and on back/forward cache restore;
  - blog/home grids overflowing the gutter at 320px;
  - `.btn` text not centred;
  - footer contact column breaking at 901–1024px;
  - orphan cards and the empty hero half on tablets;
  - the hero badge at 320px;
  - long URLs in `.prose`;
  - tap targets under 44px on mobile;
  - heavy 2 MB images without responsive sources.

  Acceptance: no horizontal overflow on any page at 320–1280px, and each listed defect has a test or a visual check.
- **S3** — "que se soporte todo lo que usa en lor principales navegadores del mercado". Assumption: the target is Baseline Widely Available, i.e. Chrome/Edge 107+, Firefox 104+, Safari/iOS 16+ and Samsung Internet 21+. This is the default build target of Vite 7 in this project. Required changes:
  - give `<summary>` an inner flex wrapper, because older WebKit ignores flex on `<summary>`;
  - add the unprefixed `text-size-adjust`;
  - keep the `visibility` fallback wherever `inert` is used, because Firefox below 112 ignores `inert`.

Out of scope (not requested; listed as follow-ups):
- focus trap in the drawer;
- dead CSS in `sobre-mi.astro`;
- broken `modality` label references;
- replacing emoji with SVG icons;
- `prefers-reduced-motion`;
- showing the hero photo on phones.

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S1, S2 | inline | done | see L4 |
| T2 | S2 (menu, breakpoint, Escape, hamburger size) | delegated W1 | pending | |
| T3 | S2 (responsive images) | delegated W2 | pending | |
| T4 | S2 (layout fixes) | inline | pending | |
| T5 | S2 (tap targets) | inline | pending | |
| T6 | S3 | inline | pending | |

Route evidence:
- T2 and T3 are independent units with disjoint edit surfaces: `Header.astro` for T2; images, `<img>` markup in `index.astro`/`sobre-mi.astro` and `src/assets` for T3. Each needs several minutes of work, so they are launched together (parallel trigger). The parent context is also long, which adds the context backstop as a second reason.
- T4 edits `index.astro` CSS, so it runs after T3.

## Log

- **L1** (2026-11-26, user, verbatim): "pues que emule las dimensiones de ese omov il con los que usa playright y listo"
- **L2** (2026-11-26, user, verbatim): "hay qu epreparar al pagina para que se vea bien en moovil y tablets y que se soporte todo lo que usa en lor principales navegadores del mercado"
- **L3** (2026-11-26): responsive audit, run by a read-only agent with Chromium at 10 widths × 8 pages. No horizontal overflow, no console errors, worst CLS 0.085.
  - Must-fix: the undefined spacing tokens and the drawer `overflow-y: hidden` (`Header.astro:287`).
  - Browser support: doiuse found only harmless items; `inert` needs Firefox 112+; flex on `<summary>` is unverified on Safari 16.
  - Note: a previous change set the drawer to `overflow-y: hidden` to remove an unwanted scrollbar track, so T2 must keep portrait free of a scrollbar while allowing scroll when content overflows.
- **L4** (2026-11-26): T1 done.
  - Playwright projects: `chromium`, `Mobile iPhone 13` and `Tablet iPad Mini`, all rendered with Chromium. `E2E_PORT` sets the preview port.
  - `tests/unit/css-tokens.test.ts` went RED on `--space-10` and `--space-5`; defining them in `global.css` made it GREEN.
  - `tests/e2e/responsive.spec.ts` checks for horizontal overflow on 8 pages × 9 widths and passes.
  - Suite: 101 passed, 16 skipped, 6 failed. The 6 failures are the 2 baseline tests (`aria-current`, `locator('footer')`) in each of the 3 projects.
