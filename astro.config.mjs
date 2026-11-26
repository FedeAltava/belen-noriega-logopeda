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
});
