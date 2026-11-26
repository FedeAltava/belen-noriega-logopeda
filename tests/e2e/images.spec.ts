import { test, expect, type Page } from '@playwright/test';

// Pages that render content photos.
const PAGES = ['/', '/sobre-mi'];
// Content images live inside <main>; decorative SVGs are excluded.
const CONTENT_IMAGES = 'main img:not([src$=".svg"])';
const MAX_MOBILE_BYTES = 150 * 1024;

// Lazy images that are off-screen or hidden never load on their own, so force them
// to load and wait until every content image has decoded its natural size.
async function loadAllContentImages(page: Page) {
  await page.evaluate((selector) => {
    document.querySelectorAll<HTMLImageElement>(selector).forEach((img) => {
      img.loading = 'eager';
    });
  }, CONTENT_IMAGES);
  await expect
    .poll(() =>
      page.evaluate(
        (selector) =>
          [...document.querySelectorAll<HTMLImageElement>(selector)].every(
            (img) => img.complete && img.naturalWidth > 0,
          ),
        CONTENT_IMAGES,
      ),
    )
    .toBe(true);
}

test.describe('Imágenes responsive y optimizadas', () => {
  for (const path of PAGES) {
    test(`${path} sirve cada imagen en <picture> con fuentes AVIF y WebP`, async ({ page }) => {
      await page.goto(path);
      const images = page.locator(CONTENT_IMAGES);
      const count = await images.count();
      expect(count).toBeGreaterThan(0);

      for (let i = 0; i < count; i++) {
        const img = images.nth(i);
        const label = (await img.getAttribute('alt')) ?? `img #${i}`;
        const picture = img.locator('xpath=parent::picture');
        await expect(picture, `${label} must be wrapped in <picture>`).toHaveCount(1);

        for (const type of ['image/avif', 'image/webp']) {
          const source = picture.locator(`source[type="${type}"]`);
          await expect(source, `${label} needs a ${type} source`).toHaveCount(1);
          // Width descriptors plus sizes let the browser pick a variant for the viewport.
          await expect(source).toHaveAttribute('srcset', /\s\d+w(,|$)/);
          await expect(source).toHaveAttribute('sizes', /\S/);
        }
      }
    });

    test(`${path} usa JPEG como formato de respaldo para las fotos`, async ({ page }) => {
      await page.goto(path);
      // No target browser downloads the fallback, but a PNG fallback of a photo bloats the build.
      const fallbacks = await page
        .locator(CONTENT_IMAGES)
        .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('src') ?? ''));
      for (const src of fallbacks) expect(src).toMatch(/\.jpe?g(\?|$)/);
    });

    test(`${path} declara width y height con la proporción real de cada imagen`, async ({ page }) => {
      await page.goto(path);
      await loadAllContentImages(page);

      const mismatches = await page.evaluate((selector) => {
        return [...document.querySelectorAll<HTMLImageElement>(selector)].flatMap((img) => {
          const width = Number(img.getAttribute('width'));
          const height = Number(img.getAttribute('height'));
          if (!width || !height) return [`${img.alt}: missing width/height attributes`];
          const declared = width / height;
          const natural = img.naturalWidth / img.naturalHeight;
          const drift = Math.abs(declared / natural - 1);
          return drift > 0.02
            ? [`${img.alt}: declared ${width}x${height}, natural ${img.naturalWidth}x${img.naturalHeight}`]
            : [];
        });
      }, CONTENT_IMAGES);

      expect(mismatches).toEqual([]);
    });

    test(`${path} descarga menos de 150 KB por imagen en un móvil de 390 px`, async ({ browser, baseURL }, testInfo) => {
      // The viewport and pixel density are set explicitly, so one browser project is enough.
      test.skip(testInfo.project.name !== 'chromium', 'runs once');
      // iPhone 13 metrics: 390 px wide at 3x density, the worst case for srcset selection.
      const context = await browser.newContext({
        baseURL,
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.goto(path);

      // Scroll each visible image into view so lazy images are requested the way a user would.
      const images = page.locator(CONTENT_IMAGES);
      for (let i = 0; i < (await images.count()); i++) {
        const img = images.nth(i);
        if (await img.isVisible()) await img.scrollIntoViewIfNeeded();
      }

      // Every visible image must have loaded; hidden ones count only if the browser fetched them.
      await expect
        .poll(() =>
          page.evaluate(
            (selector) =>
              [...document.querySelectorAll<HTMLImageElement>(selector)]
                .filter((img) => img.checkVisibility() || img.currentSrc)
                .every((img) => img.complete && img.naturalWidth > 0),
            CONTENT_IMAGES,
          ),
        )
        .toBe(true);

      const downloads = await page.evaluate((selector) => {
        const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        return [...document.querySelectorAll<HTMLImageElement>(selector)]
          .filter((img) => img.currentSrc)
          .map((img) => ({
            image: `${img.alt} (${img.currentSrc})`,
            // 0 or -1 means the download was not observed, which must not pass silently.
            bytes: entries.find((entry) => entry.name === img.currentSrc)?.encodedBodySize ?? -1,
          }));
      }, CONTENT_IMAGES);
      await context.close();

      expect(downloads.length).toBeGreaterThan(0);
      const heavy = downloads.filter(({ bytes }) => bytes <= 0 || bytes > MAX_MOBILE_BYTES);
      expect(heavy).toEqual([]);
    });
  }
});
