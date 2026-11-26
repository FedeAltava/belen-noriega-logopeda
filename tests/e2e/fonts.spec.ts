import { test, expect, type Page } from '@playwright/test';

// Hosts of the Google Fonts service; the site must never contact them.
const GOOGLE_FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const PAGES = ['/', '/contacto', '/blog'];
const LEGAL_PAGES = ['/politica-privacidad', '/cookies'];

// Records every request URL and every font file URL the page asks for.
function trackRequests(page: Page) {
  const all: string[] = [];
  const fonts: string[] = [];
  page.on('request', (request) => {
    all.push(request.url());
    if (request.resourceType() === 'font') fonts.push(request.url());
  });
  return { all, fonts };
}

async function waitForFonts(page: Page) {
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

test.describe('Tipografías alojadas en el propio sitio', () => {
  for (const path of PAGES) {
    test(`${path} no hace peticiones a Google Fonts`, async ({ page }) => {
      const requests = trackRequests(page);
      await page.goto(path);
      await waitForFonts(page);

      const googleRequests = requests.all.filter((url) =>
        GOOGLE_FONT_HOSTS.some((host) => new URL(url).hostname.includes(host)),
      );
      expect(googleRequests).toEqual([]);
    });
  }

  test('Playfair Display y Nunito se cargan desde el propio dominio', async ({ page }) => {
    const requests = trackRequests(page);
    await page.goto('/');
    await waitForFonts(page);

    const result = await page.evaluate(() => {
      const loadedFamilies = [...document.fonts]
        .filter((face) => face.status === 'loaded')
        .map((face) => face.family.replace(/["']/g, ''));
      return {
        playfair: document.fonts.check('700 32px "Playfair Display"'),
        nunito: document.fonts.check('400 16px Nunito'),
        loadedFamilies,
      };
    });
    expect(result.playfair).toBe(true);
    expect(result.nunito).toBe(true);
    // check() is also true when no face matches, so require loaded faces of both families.
    expect(result.loadedFamilies).toContain('Playfair Display');
    expect(result.loadedFamilies).toContain('Nunito');

    const origin = new URL(page.url()).origin;
    expect(requests.fonts.length).toBeGreaterThanOrEqual(2);
    for (const url of requests.fonts) {
      expect(new URL(url).origin, url).toBe(origin);
    }
  });

  for (const path of LEGAL_PAGES) {
    test(`${path} no menciona Google Fonts`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('body')).not.toContainText('Google Fonts');
    });
  }
});
