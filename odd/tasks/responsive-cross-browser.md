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
| T2 | S2 (menu, breakpoint, Escape, hamburger size) | delegated W1 | done | `a2d7cb5`; RED 6/7 → GREEN 7/7 |
| T3 | S2 (responsive images) | delegated W2 | done | `43e5a60`, `419ea5d`; RED 14 → GREEN; ~2 MB → 12–44 kB per photo |
| T4 | S2 (layout fixes) | inline | done | `b252812`, latest commit; RED 4+7 → GREEN |
| T5 | S2 (tap targets) | inline | done | `b252812`; RED 8 → GREEN |
| T6 | S3 | inline | done | `288a6ad`; RED 1 → GREEN |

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
- **L5** (2026-11-26): T2 by W1 was cherry-picked as `a2d7cb5`.
  - One `matchMedia('(max-width: 900px)')` drives the menu JS, with `syncInert()`.
  - The menu closes with Escape and on `pageshow` when the page is restored from the back/forward cache.
  - The drawer uses `overflow-y: auto` with `overscroll-behavior: contain`.
  - The toggle is now 44px.
- **L6** (2026-11-26): T3 by W2 was cherry-picked as `43e5a60`.
  - `<Picture>` serves AVIF and WebP; the photos moved to `src/assets/images`.
  - W2 reported that a PNG fallback re-encodes photos larger than the originals. No target browser downloads the fallback, and none of the photos has alpha, so `419ea5d` switches the fallback to `jpg`. `dist/_astro` went from about 14 MB to 2.1 MB.
- **L7** (2026-11-26): T5 and T6 were committed as `b252812` and `288a6ad`; T4 as `b252812` plus the home commit.
  - Blog: explicit columns, with the first post featured when there are 2 columns.
  - Footer: 3 columns under the brand up to 1100px.
  - `.btn` text is centred; `.prose` gets `overflow-wrap: anywhere`.
  - Home: services and testimonials use 3 columns from 768px and 1 below. The hero photo stays visible at 200px on tablets (601–900px). The badge letter-spacing is reduced at ≤600px.
- **L8** (2026-11-26): final run. Vitest 26/26. Playwright on 3 projects: 152 passed, 76 skipped (chromium-only specs), 6 failed (the 2 baseline tests × 3 projects).
  - Not verified: real WebKit, Firefox and Samsung engines; only Chromium is installed.
  - Follow-ups: the out-of-scope list in Specs, and the 2 baseline failures.
