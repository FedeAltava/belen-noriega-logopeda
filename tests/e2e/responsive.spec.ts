import { test, expect } from '@playwright/test';

const PAGES = [
  '/',
  '/servicios',
  '/sobre-mi',
  '/blog',
  '/blog/que-es-la-disfagia',
  '/faq',
  '/contacto',
  '/aviso-legal',
];
const WIDTHS = [320, 360, 390, 430, 768, 820, 900, 1024, 1280];

test.describe('Responsive — sin desbordamiento horizontal', () => {
  for (const path of PAGES) {
    test(`${path} no desborda entre 320 y 1280 px`, async ({ page }, testInfo) => {
      // Widths are set explicitly, so one browser project is enough.
      test.skip(testInfo.project.name !== 'chromium', 'runs once');
      const overflowing: string[] = [];
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (overflow > 0) overflowing.push(`${width}px (+${overflow}px)`);
      }
      expect(overflowing).toEqual([]);
    });
  }
});
