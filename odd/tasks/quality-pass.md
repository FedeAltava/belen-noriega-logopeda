# Quality pass

Objective: fix every open item from the audits that needs no user decision or data.
Branch: `feat/quality-pass` (from `master` at `33e5c22`). Delivery: local branch; merge and push need the user's go-ahead. Tests: Vitest (`npm test`), Playwright (`npm run test:e2e`, Chromium-based projects only).

## Specs

User request (L1): "dale caña y soluciona todo lo que puedas". It refers to the open list given on 2026-11-26.

Excluded, because the user decided or the work needs user data or decisions:
- form sending (the user said: "el formulario de contacto aun no quiero que sea funcional");
- legal holder data;
- whether disfagia is a service;
- whether the testimonials comply with health-advertising rules;
- emoji → SVG icons;
- showing the hero photo on phones;
- real Safari, Firefox and Samsung testing.

- **S1 — Bugs and SEO (U1)**
  - Active nav link: `aria-current` must work in the production build. The pathname has a trailing slash and the links do not, so normalise the comparison.
  - The footer e2e test must target the site footer, not the testimonial `<footer>`s.
  - `/og-default.jpg` must exist (1200×630).
  - JSON-LD:
    - The page `schema` must be added to the MedicalBusiness schema, not replace it.
    - Phone and email come from `CONTACT`.
    - `sameAs` includes LinkedIn; add `image`.
  - FAQ JSON-LD lists the same 9 questions the page shows; remove the invalid FAQ and Review microdata.
  - Every page `<title>` is at most 60 characters and every meta description is 70–160 characters.
  - Remove the fake, unused `SITE.twitter`.
  - Link `favicon.ico`.
  - `BaseLayout` reuses `buildPageTitle`/`buildCanonical` from `src/utils/helpers.ts`.
- **S2 — Accessibility (U2)**
  - A visible `:focus-visible` style everywhere, including form inputs.
  - A skip link to `#main-content`.
  - Focus stays inside the open mobile menu (keep the `visibility` fallback).
  - The "Modalidad" radios use `fieldset`/`legend`.
  - Inputs reference their error with `aria-describedby`; there is a single live-region strategy; submit focuses the first invalid field.
  - Add "Fisuras labio palatinas" to the service select.
  - Contact form validation reuses `isValidEmail` from helpers.
  - `prefers-reduced-motion` support.
  - The footer logo has no `aria-label` that hides its visible text.
  - Decorative emoji are `aria-hidden`.
- **S3 — Fonts and privacy (U3)**
  - Self-host Playfair Display and Nunito; there are no requests to Google at runtime.
  - The privacy and cookie pages no longer claim the site uses Google Fonts.
- **S4 — Cleanup and tooling (U4)**
  - Remove dead CSS in `sobre-mi.astro`, unused imports, and unused SVGs in `public/images`.
  - Write a project README.
  - Add `astro check` (with `@astrojs/check` and `typescript` as dev dependencies) as `npm run check` and fix what it reports.
  - Remove the redundant `playwright` dependency, which `@playwright/test` already provides.

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S1 | delegated U1 (worktree) | done | `96da86f`, `ed37723`, `020fc09`; RED 8 → GREEN |
| T2 | S2 | delegated U2 (worktree) | done | `dd73399`, `c863d79`, `8090d12`; RED 15/18 → GREEN |
| T3 | S3 | delegated U3 (worktree) | done | `4db1734`; RED 6 → GREEN |
| T4 | S4 | delegated U4 (main tree) | done | `a6a992e`, `86b5c22`, `27d7be5`, `62b1a9a`, `66a65d3`; `astro check` 0/0/0 |

Route evidence:
- T1–T3 are independent units of behaviour, each several files and 100+ lines. They run in parallel in isolated worktrees because some files are shared at different hunks (`BaseLayout`, `index.astro`, `Header.astro`, `global.css`).
- The parent context is long, which triggers the context backstop.
- T4 changes dependencies (risk item 5) and type-checks the merged result, so it runs last.

## Log

- **L1** (2026-11-26, user, verbatim): "dale caña y soluciona todo lo que puedas"
- **L2** (2026-11-26): U1, U2 and U3 ran in parallel worktrees. The worktrees were created from `master` (`33e5c22`); each writer fast-forwarded to `ec1ad7a` first.
  - Cherry-picks applied cleanly in the order U3, U1, U2.
  - Seam check: Vitest 31/31; Playwright 247 passed, 80 skipped, 0 failed. The 2 baseline failures (`aria-current`, `locator('footer')`) are fixed.
- **L3** (2026-11-26): U4 finished in the main tree.
  - Added `@astrojs/check` ^0.9.12 and `typescript` ^6.0.3; removed `playwright`.
  - tsconfig now excludes generated report folders; `astro check` reports 0 errors, 0 warnings and 0 hints.
  - Removed dead CSS, unused imports and the 2 unused SVGs; wrote the README; `.gitignore` uses `node_modules`.
  - The footer email test now counts line tops.
- **L4** (2026-11-26): `npm audit` reports 15 vulnerabilities (1 critical, 10 high), all also present at the baseline.
  - `npm audit fix` (no `--force`) crashed inside npm with `Cannot read properties of null (reading 'edgesOut')` and changed nothing.
  - Not retried. It likely needs a clean `node_modules` reinstall; pending.
- **L5** (2026-11-26): U2 named risk item 3 for its global `:focus-visible` and reduced-motion rules. The parent judged them requested changes, not a contract break, so they get no verifier.
  - The dependency change in `a6a992e` (item 5) gets one independent verifier in a fresh clone.
- **L6** (2026-11-26): independent verifier verdict: PASS, no blockers.
  - Checked in a fresh clone: `npm ci`, `npm run check` (0/0/0), Vitest 31/31, build of 12 pages, Playwright 247 passed and 0 failed with the `playwright` devDependency removed.
  - `npm ls` is consistent. The `dist/` diff against `ec1ad7a` contains only changes explained by S1–S4.
  - Advisories:
    - The lockfile regeneration bumped `tinyglobby` 0.2.16 → 0.2.17 and `@emnapi/runtime` 1.10.0 → 1.11.3, with no output change.
    - The 15 `npm audit` findings predate this work.
- **Close**: S1–S4 are done.
  - Pending: `npm audit fix` (npm crashed, see L4); the merge into `master` and the push wait for the user.
  - Excluded items need user decisions or data, as listed in Specs.
