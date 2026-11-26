# Pre-launch fixes

Objective: fix the launch blockers found in the 2026-11-26 audit, in the order the user set.
Branch: `feat/pre-launch-fixes` · Delivery: local branch, no remote configured (PR slicing not applicable) · Tests: Vitest (`npm test`), Playwright (`npm run test:e2e`).

## Specs

- **S1** — "Hacer commit de lo que hay." Version the existing, untracked site work. Generated artifacts (`coverage/`, `playwright-report/`, `test-results/`) are ignored, not committed. Agent tooling (`.atl/`) stays untracked.
- **S2** — "Conectar el formulario a un servicio real (Formspree, Web3Forms o una función serverless)." **Deferred by the user:** "el formulario de contacto aun no quiero que sea funcional". No change to the form's submit behaviour.
- **S3** — "Crear las páginas legales." Pages at the URLs the site already links to: `/aviso-legal`, `/politica-privacidad`, `/cookies` (`src/components/Footer.astro:67-71`, `src/components/ContactForm.astro:99`). Acceptance: every footer legal link returns 200 in the production build. Assumption: holder data that is not in the repo (NIF, membership number, professional address) is shown as a clearly marked placeholder until the user provides it.
- **S4** — "Arreglar el blog: o lo pasamos a content collections con posts reales, o lo ocultamos hasta tener contenido." Resolved by L6: the site is a preview with mock data, so posts move to a content collection with mock content (not real posts, not hidden). Acceptance: every post link on `/blog` opens a detail page whose `h1` is the post title; the blog index keeps its current cards and order.
- **S5** — "Corregir el menú móvil y el contraste." Mobile menu: the overlay must close the menu on every open, not only the first (`src/components/Header.astro:75`). Contrast: text/background pairs flagged in the audit reach WCAG AA (4.5:1 for normal text).

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S1 | inline | done | `0bc3952`, `afd5013`; assess: medium, under_budget |
| T2 | S2 | — | deferred by user | |
| T3 | S3 | inline | done | `9d9ba85`; RED 4 failed (404) → GREEN 23 passed; assess: medium, under_budget |
| T4 | S4 | inline | done | `1603fcf`; RED 2 failed (404, no back link) → GREEN 26 passed; blog index `<main>` identical to base except whitespace inside `<time>`; assess: medium, under_budget |
| T5 | S5 | inline | done | `9e94971` (overlay), `44a3097` (contrast); RED 9 unit + 5 e2e failed → GREEN 25 unit, 31 e2e passed; assess: medium, under_budget |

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
- **L6** (2026-11-26, user, verbatim): "no voy a publicarlo es solo para ver como quedaria ocn data moqueada". The site is a local preview with mock data; S4 rewritten accordingly. Publishing warnings (fake form success, legal placeholders) do not block this preview.
- **L7** (2026-11-26): T4 committed as `1603fcf`. Posts live in `src/content/blog/*.md` (mock content), loaded by `src/content.config.ts`; the index sorts by date and reuses `formatDate` from `src/utils/helpers.ts`; `src/pages/blog/[id].astro` renders each post. Long-form styles moved to a shared `.prose` class in `global.css`, now also used by `LegalLayout`.
- **L8** (2026-11-26): T5 committed as `9e94971` and `44a3097`. The overlay fix removes the inline `pointer-events: none` that overrode the `.is-visible` class after the first close. The contrast tokens changed: `--color-primary` from `#d4846a` to `#b75535`, `--color-primary-dark` from `#b5674f` to `#90432a` (now used for badge text), and `--color-text-light` from `#9c8c84` to `#7f6f66`. Two tokens are new: `--color-text-inverse-muted` `#9e8a80` (footer bottom) and `--color-error` `#db3333`. `tests/unit/contrast.test.ts` checks the token pairs, and e2e checks that the components use those tokens.
- **Close**: S1, S3, S4 and S5 are done. S2 is deferred by the user. The 2 baseline e2e failures and the missing WebKit browser remain; they are outside this scope.
