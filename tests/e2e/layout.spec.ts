import { test, expect, type Page } from '@playwright/test';

// These tests set their own viewport, so one browser project is enough.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'runs once');
});

async function rowSizes(page: Page, selector: string): Promise<number[]> {
  const tops = await page.locator(selector).evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().top)),
  );
  const rows = new Map<number, number>();
  for (const top of tops) rows.set(top, (rows.get(top) ?? 0) + 1);
  return [...rows.values()];
}

test.describe('Layout responsive', () => {
  test('las tarjetas del blog respetan el margen lateral a 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/blog');
    const rights = await page.locator('.post-card').evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().right),
    );
    for (const right of rights) expect(right).toBeLessThanOrEqual(320 - 16);
  });

  for (const width of [768, 1024]) {
    test(`el blog no deja una tarjeta huérfana en la última fila a ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/blog');
      const rows = await rowSizes(page, '.post-card');
      expect(rows.at(-1)).toBe(Math.max(...rows));
    });
  }

  for (const width of [768, 1024]) {
    for (const selector of ['.service-card', '.testimonial']) {
      test(`la home no deja ${selector} huérfana en la última fila a ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/');
        const rows = await rowSizes(page, selector);
        expect(rows.at(-1)).toBe(Math.max(...rows));
      });
    }
  }

  test('la foto del hero se muestra en tablet y se oculta en móvil', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await expect(page.locator('.hero__photo')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.hero__photo')).toBeHidden();
  });

  test('la etiqueta del hero ocupa una sola línea a 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const height = await page.locator('.hero__badge').first().evaluate((el) => el.getBoundingClientRect().height);
    expect(height).toBeLessThan(36);
  });

  test('el texto de los botones está centrado', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto('/contacto');
    await expect(page.locator('#submit-btn')).toHaveCSS('justify-content', 'center');
    await expect(page.locator('#submit-btn')).toHaveCSS('text-align', 'center');
  });

  for (const width of [901, 960, 1024]) {
    test(`el email del footer cabe en una línea a ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      // Chromium may return several client rects for one line (one per inline fragment),
      // so count distinct line tops instead of rects.
      const lines = await page
        .locator('.footer__contact a[href^="mailto:"]')
        .evaluate(
          (el) => new Set(Array.from(el.getClientRects(), (rect) => Math.round(rect.top))).size,
        );
      expect(lines).toBe(1);
    });
  }
});

test.describe('Áreas táctiles en móvil (mínimo 44 px de alto)', () => {
  const targets = [
    { path: '/', selector: '.footer__link' },
    { path: '/', selector: '.service-card__link' },
    { path: '/blog', selector: '.post-card__link' },
    { path: '/blog/que-es-la-disfagia', selector: '.post-hero__back' },
    { path: '/contacto', selector: 'a.contact-info__value' },
    { path: '/contacto', selector: '.form-radio' },
    { path: '/contacto', selector: '.form-checkbox' },
  ];

  for (const { path, selector } of targets) {
    test(`${selector} en ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const heights = await page.locator(selector).evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().height),
      );
      expect(heights.length).toBeGreaterThan(0);
      for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
    });
  }

  test('las casillas del formulario miden al menos 20 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/contacto');
    const boxes = await page
      .locator('.form-radio input, .form-checkbox input')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(20);
      expect(box.height).toBeGreaterThanOrEqual(20);
    }
  });
});
