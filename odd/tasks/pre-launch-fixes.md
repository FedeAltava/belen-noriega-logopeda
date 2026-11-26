# Pre-launch fixes

Objective: fix the launch blockers found in the 2026-11-26 audit, in the order the user set.
Branch: `feat/pre-launch-fixes` · Delivery: local branch, no remote configured (PR slicing not applicable) · Tests: Vitest (`npm test`), Playwright (`npm run test:e2e`).

## Specs

- **S1** — "Hacer commit de lo que hay." Version the existing, untracked site work. Generated artifacts (`coverage/`, `playwright-report/`, `test-results/`) are ignored, not committed. Agent tooling (`.atl/`) stays untracked.
- **S2** — "Conectar el formulario a un servicio real (Formspree, Web3Forms o una función serverless)." **Deferred by the user:** "el formulario de contacto aun no quiero que sea funcional". No change to the form's submit behaviour.
- **S3** — "Crear las páginas legales." Pages at the URLs the site already links to: `/aviso-legal`, `/politica-privacidad`, `/cookies` (`src/components/Footer.astro:67-71`, `src/components/ContactForm.astro:99`). Acceptance: every footer legal link returns 200 in the production build. Assumption: holder data that is not in the repo (NIF, membership number, professional address) is shown as a clearly marked placeholder until the user provides it.
- **S4** — "Arreglar el blog: o lo pasamos a content collections con posts reales, o lo ocultamos hasta tener contenido." Needs a user decision between the two options. Acceptance: no link on the site points to a non-existent `/blog/{slug}`.
- **S5** — "Corregir el menú móvil y el contraste." Mobile menu: the overlay must close the menu on every open, not only the first (`src/components/Header.astro:75`). Contrast: text/background pairs flagged in the audit reach WCAG AA (4.5:1 for normal text).

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S1 | inline | done | `0bc3952`, `afd5013`; assess: medium, under_budget |
| T2 | S2 | — | deferred by user | |
| T3 | S3 | inline | done | `9d9ba85`; RED 4 failed (404) → GREEN 23 passed; assess: medium, under_budget |
| T4 | S4 | inline | blocked: user decision | |
| T5 | S5 | inline | pending | |

Route evidence: each task is one understood change with no writer reason (no parallel independent units, no context backstop), so all run inline.

## Log

- **L1** (2026-11-26, user, verbatim):
  > 1. Hacer commit de lo que hay.
  > 2. Conectar el formulario a un servicio real (Formspree, Web3Forms o una función serverless).
  > 3. Crear las páginas legales.
  > 4. Arreglar el blog: o lo pasamos a content collections con posts reales, o lo ocultamos hasta tener contenido.
  > 5. Corregir el menú móvil y el contraste.
  >
  > sigue el orden pero el formulario de contacto aun no quiero que sea funcional
- **L2** (2026-11-26): created branch `feat/pre-launch-fixes` from `master` (only branch, no remote). Receipt-driven development is on by default.
- **L3** (2026-11-26): T1 committed as `0bc3952` (ignore test artifacts) and `afd5013` (existing site work). `.atl/` left untracked.
- **L4** (2026-11-26): e2e baseline on Chromium before T3: 18 passed, 2 failed (`aria-current` trailing slash, `locator('footer')` strict mode). Both predate this work. The Mobile Safari project cannot run: the WebKit browser is not installed locally.
- **L5** (2026-11-26): T3 committed as `9d9ba85`. Added `LEGAL` holder data in `src/data/site.ts` (NIF, address, college and membership number are `[PENDIENTE: …]` placeholders), a shared `LegalLayout` with `noindex`, the three pages, and a sitemap filter so the pages that `robots.txt` disallows are not submitted. Follow-ups not done: a first-layer data protection notice under the form, and adding the form provider to the privacy policy once S2 is resumed.
- **Next**: T4 needs the user's choice: real posts in content collections, or hide the blog.
