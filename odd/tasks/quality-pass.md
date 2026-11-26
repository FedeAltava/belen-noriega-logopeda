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
| T1 | S1 | delegated U1 (worktree) | pending | |
| T2 | S2 | delegated U2 (worktree) | pending | |
| T3 | S3 | delegated U3 (worktree) | pending | |
| T4 | S4 | after T1–T3 | pending | |

Route evidence:
- T1–T3 are independent units of behaviour, each several files and 100+ lines. They run in parallel in isolated worktrees because some files are shared at different hunks (`BaseLayout`, `index.astro`, `Header.astro`, `global.css`).
- The parent context is long, which triggers the context backstop.
- T4 changes dependencies (risk item 5) and type-checks the merged result, so it runs last.

## Log

- **L1** (2026-11-26, user, verbatim): "dale caña y soluciona todo lo que puedas"
