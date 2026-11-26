// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// robots.txt disallows the legal pages, so the sitemap must not submit them either.
const LEGAL_PATHS = ['/aviso-legal/', '/politica-privacidad/', '/cookies/'];

export default defineConfig({
  site: 'https://www.belennoriegalogopeda.es',
  integrations: [
    sitemap({
      filter: (page) => !LEGAL_PATHS.includes(new URL(page).pathname),
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
    }),
  ],
  compressHTML: true,
  vite: {
    build: {
      // Vite 8 minifies CSS with Lightning CSS by default, which keeps only the last of
      // `backdrop-filter`/`-webkit-backdrop-filter` (losing the header blur in Chromium).
      // esbuild minifies CSS the same way Astro 6 did (it needs `esbuild` installed).
      cssMinify: 'esbuild',
      // Astro 7's compiler writes `max-width` media queries as range syntax (`width<=…`), which
      // Safari < 16.4 ignores. Targeting Vite 7's default browsers turns them back into `max-width`.
      cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari16'],
      // Keep JS on the same browser target as CSS (Vite 8 defaults to safari16.4 / firefox114).
      target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    },
  },
});
