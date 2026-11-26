import { test, expect, type Page } from '@playwright/test';

// Opens the drawer and waits until its slide-in transition has finished.
async function openMenu(page: Page) {
  const nav = page.locator('#main-nav');
  await page.locator('#menu-toggle').click();
  await expect(nav).toHaveClass(/is-open/);
  await expect
    .poll(() => nav.evaluate((el) => Math.round(el.getBoundingClientRect().right - window.innerWidth)))
    .toBe(0);
}

test.describe('Menú móvil — desplazamiento, breakpoint y cierre', () => {
  for (const viewport of [
    { width: 844, height: 390 },
    { width: 667, height: 375 },
  ]) {
    test(`en horizontal ${viewport.width}×${viewport.height} el último enlace del menú es alcanzable y navega a /contacto`, async ({ page }, testInfo) => {
      // The viewport is set explicitly, so one browser project is enough.
      test.skip(testInfo.project.name !== 'chromium', 'runs once');
      await page.setViewportSize(viewport);
      await page.goto('/');
      await openMenu(page);

      const nav = page.locator('#main-nav');
      const lastLink = nav.locator('a').last();
      await expect(lastLink).toHaveAttribute('href', '/contacto');

      // Scroll the way a user does (wheel over the drawer), not programmatically,
      // because a programmatic scroll also moves an `overflow: hidden` box.
      const navBox = await nav.boundingBox();
      if (!navBox) throw new Error('the drawer has no layout box');
      await page.mouse.move(navBox.x + navBox.width / 2, navBox.y + navBox.height / 2);
      await page.mouse.wheel(0, 2000);

      await expect
        .poll(async () => {
          const box = await lastLink.boundingBox();
          return box !== null && box.y >= 0 && box.y + box.height <= viewport.height;
        })
        .toBe(true);

      // Click at the link's on-screen position so Playwright cannot scroll it into view for us.
      const linkBox = await lastLink.boundingBox();
      if (!linkBox) throw new Error('the last drawer link has no layout box');
      await page.mouse.click(linkBox.x + linkBox.width / 2, linkBox.y + linkBox.height / 2);
      await expect(page).toHaveURL('/contacto');
    });
  }

  test('en vertical 390×844 el menú abierto no desborda', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await openMenu(page);

    const overflow = await page.locator('#main-nav').evaluate((el) => ({
      vertical: el.scrollHeight - el.clientHeight,
      horizontal: el.scrollWidth - el.clientWidth,
    }));
    expect(overflow).toEqual({ vertical: 0, horizontal: 0 });
  });

  test('a 900 px pulsar un enlace del menú lo cierra y desbloquea el scroll', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('/');
    await openMenu(page);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

    // Keep the page in place so the drawer state can be observed after the tap.
    await page.locator('#main-nav').evaluate((nav) => {
      nav.addEventListener('click', (event) => event.preventDefault());
    });
    await page.locator('#main-nav a[href="/servicios"]').click();

    const nav = page.locator('#main-nav');
    await expect(nav).not.toHaveClass(/is-open/);
    await expect(nav).toHaveAttribute('inert', '');
    await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });

  test('Escape cierra el menú y devuelve el foco al botón', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await openMenu(page);

    // Move focus into the drawer first, as a keyboard user would.
    await page.locator('#main-nav a').first().focus();
    await page.keyboard.press('Escape');

    const toggle = page.locator('#menu-toggle');
    await expect(page.locator('#main-nav')).not.toHaveClass(/is-open/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });

  test('al restaurar la página desde la caché atrás/adelante el menú queda cerrado', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await openMenu(page);

    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });

    const nav = page.locator('#main-nav');
    await expect(nav).not.toHaveClass(/is-open/);
    await expect(nav).toHaveAttribute('inert', '');
    await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });

  test('el botón del menú mide al menos 44×44 px', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const box = await page.locator('#menu-toggle').boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
});
