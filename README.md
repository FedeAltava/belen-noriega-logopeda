# Belén Noriega Logopeda

Website for Belén Noriega Mayo, a speech therapist (logopeda) in Castellón, Spain. The site is in Spanish and presents her services, background, FAQ, blog and contact details.

## Stack

- [Astro 7](https://docs.astro.build), built as a fully static site (`dist/`).
- Content collections for the blog (`src/content.config.ts`).
- `astro:assets` for optimised images (`src/assets/images`).
- Self-hosted fonts (Playfair Display and Nunito, `public/fonts`), so visitors never contact Google.
- `@astrojs/sitemap` for the sitemap.

Requires Node.js 22.12 or later.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at `localhost:4321`. |
| `npm run build` | Build the static site into `dist/`. |
| `npm run preview` | Serve the built site locally. |
| `npm test` | Run the Vitest unit tests. |
| `npm run test:e2e` | Build, preview and run the Playwright end-to-end tests. |
| `npm run check` | Type-check `.astro` and TypeScript files with `astro check`. |

## Tests

- **Unit** (`tests/unit`): Vitest, for helpers, CSS tokens and colour contrast.
- **End-to-end** (`tests/e2e`): Playwright with three projects, all rendered with Chromium: `chromium` (desktop), `Mobile iPhone 13` and `Tablet iPad Mini`. Install the browser once with `npx playwright install chromium`.
- The e2e server uses port 4321 by default. Set `E2E_PORT` to run on another port, for example next to a running dev server: `E2E_PORT=4371 npm run test:e2e`.

## Where content lives

- `src/data/site.ts`: site metadata, contact details, services and navigation. `LEGAL` holds the holder data required by Spanish law (LSSI-CE); replace every `[PENDIENTE: …]` value before launch.
- `src/content/blog`: blog posts in Markdown.
- `src/pages`: one file per page.

## Known limitations

- The contact form is intentionally non-functional: it validates input and simulates a send (`src/components/ContactForm.astro`), but no message is delivered.
- The legal holder data (NIF, address, professional college and number) is still pending.
