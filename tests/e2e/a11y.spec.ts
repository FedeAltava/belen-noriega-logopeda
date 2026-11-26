import { test, expect, type Locator, type Page } from '@playwright/test';

// Reads the focus ring of a focused element and the contrast of its colour against
// the background it is drawn on (the nearest ancestor with an opaque background).
async function focusRing(target: Locator) {
  return target.evaluate((el) => {
    const parse = (value: string) => {
      const [r, g, b, a = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
      return { r, g, b, a };
    };
    const luminance = ({ r, g, b }: { r: number; g: number; b: number }) => {
      const channel = (c: number) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };

    const style = getComputedStyle(el);
    let background = { r: 255, g: 255, b: 255, a: 1 };
    for (let node = el.parentElement; node; node = node.parentElement) {
      const color = parse(getComputedStyle(node).backgroundColor);
      if (color.a > 0) {
        background = color;
        break;
      }
    }
    const [light, dark] = [luminance(parse(style.outlineColor)), luminance(background)].sort((a, b) => b - a);
    return {
      style: style.outlineStyle,
      width: parseFloat(style.outlineWidth),
      contrast: (light + 0.05) / (dark + 0.05),
    };
  });
}

// Opens the drawer and waits until its slide-in transition has finished.
async function openMenu(page: Page) {
  const nav = page.locator('#main-nav');
  await page.locator('#menu-toggle').click();
  await expect(nav).toHaveClass(/is-open/);
  await expect
    .poll(() => nav.evaluate((el) => Math.round(el.getBoundingClientRect().right - window.innerWidth)))
    .toBe(0);
}

test.describe('Accesibilidad — foco visible', () => {
  test('un enlace enfocado con el teclado muestra un contorno visible', async ({ page }) => {
    await page.goto('/');
    // A key press first, so the browser treats the next focus as keyboard focus.
    await page.keyboard.press('Tab');
    const logo = page.locator('.header__logo');
    await logo.focus();

    const ring = await focusRing(logo);
    expect(ring.style).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(3);
    expect(ring.contrast).toBeGreaterThanOrEqual(3);
  });

  test('un enlace enfocado del footer muestra un contorno visible sobre el fondo oscuro', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const link = page.locator('.footer__link').first();
    await link.focus();

    const ring = await focusRing(link);
    expect(ring.style).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(3);
    expect(ring.contrast).toBeGreaterThanOrEqual(3);
  });

  test('un campo del formulario enfocado muestra un contorno visible', async ({ page }) => {
    await page.goto('/contacto');
    await page.keyboard.press('Tab');
    const input = page.locator('#name');
    await input.focus();

    const ring = await focusRing(input);
    expect(ring.style).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(3);
    expect(ring.contrast).toBeGreaterThanOrEqual(3);
  });
});

test.describe('Accesibilidad — enlace para saltar al contenido', () => {
  test('el primer Tab enfoca "Saltar al contenido" y al activarlo el foco pasa al contenido principal', async ({ page }) => {
    await page.goto('/');
    const skipLink = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skipLink).toHaveAttribute('href', '#main-content');
    // Hidden from view until it receives focus.
    await expect(skipLink).not.toBeInViewport();

    await page.keyboard.press('Tab');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();
  });
});

test.describe('Accesibilidad — foco en el menú móvil', () => {
  test('con el menú abierto Tab y Shift+Tab circulan entre el botón y los enlaces del menú', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await openMenu(page);

    const toggle = page.locator('#menu-toggle');
    const items = page.locator('#main-nav a');

    // Forward from the last drawer item wraps to the toggle.
    await items.last().focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();

    // Backward from the toggle wraps to the last drawer item.
    await page.keyboard.press('Shift+Tab');
    await expect(items.last()).toBeFocused();

    // Forward from the toggle enters the drawer.
    await toggle.focus();
    await page.keyboard.press('Tab');
    await expect(items.first()).toBeFocused();
  });

  test('con el menú cerrado el Tab sigue el orden normal de la página', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'runs once');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await page.keyboard.press('Tab');
    await page.locator('#menu-toggle').focus();
    await page.keyboard.press('Tab');
    const inMain = await page.evaluate(() => document.activeElement?.closest('main') !== null);
    expect(inMain).toBe(true);
  });
});

test.describe('Accesibilidad — formulario de contacto', () => {
  test('las opciones de "Modalidad preferida" están agrupadas en un fieldset con legend', async ({ page }) => {
    await page.goto('/contacto');
    const group = page.locator('fieldset', { has: page.locator('input[name="modality"]') });
    await expect(group).toHaveCount(1);
    await expect(group.locator('legend')).toHaveText('Modalidad preferida');
    await expect(group.locator('input[name="modality"]')).toHaveCount(2);
    await expect(page.getByRole('group', { name: 'Modalidad preferida' })).toBeVisible();
  });

  test('al enviar vacío el foco va al primer campo inválido, que anuncia su error', async ({ page }) => {
    await page.goto('/contacto');
    await page.locator('#submit-btn').click();

    const name = page.locator('#name');
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAttribute('aria-describedby', /\bname-error\b/);
    await expect(page.locator('#name-error')).toContainText('nombre');
    await expect(name).toHaveAccessibleDescription(/nombre/);
  });

  test('si el nombre es válido el foco va al siguiente campo inválido', async ({ page }) => {
    await page.goto('/contacto');
    await page.fill('#name', 'Ana García');
    await page.locator('#submit-btn').click();
    await expect(page.locator('#email')).toBeFocused();
    await expect(page.locator('#name')).not.toHaveAttribute('aria-invalid', /.*/);
  });

  test('cada campo validado referencia su error y los errores usan solo aria-live="polite"', async ({ page }) => {
    await page.goto('/contacto');
    for (const id of ['name', 'email', 'message', 'consent']) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('aria-describedby', new RegExp(`\\b${id}-error\\b`));
      const error = page.locator(`#${id}-error`);
      await expect(error).toHaveAttribute('aria-live', 'polite');
      await expect(error).not.toHaveAttribute('role', /.*/);
    }
  });

  test('al corregir un campo se retira aria-invalid', async ({ page }) => {
    await page.goto('/contacto');
    await page.locator('#submit-btn').click();
    await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');

    await page.fill('#name', 'Ana García');
    await page.locator('#submit-btn').click();
    await expect(page.locator('#name')).not.toHaveAttribute('aria-invalid', /.*/);
  });

  test('el selector de servicio incluye "Fisuras labio palatinas" tras "Atención Temprana"', async ({ page }) => {
    await page.goto('/contacto');
    await expect(page.locator('#service option')).toHaveText([
      'Selecciona un servicio',
      'Atención Temprana (0-6 años)',
      'Fisuras labio palatinas',
      'Terapia del Habla',
      'Disfagia',
      'Otro / Consulta general',
    ]);
  });
});

test.describe('Accesibilidad — movimiento reducido', () => {
  test('con prefers-reduced-motion el scroll no es suave y las transiciones son instantáneas', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    const duration = await page
      .locator('.btn')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeLessThanOrEqual(0.01);
  });

  test('sin preferencia de movimiento reducido se mantiene el scroll suave', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  });
});

test.describe('Accesibilidad — nombres accesibles y emoji decorativos', () => {
  test('el nombre accesible del logo del footer incluye su texto visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.footer__logo')).toHaveAccessibleName(/Belén Noriega/);
  });

  for (const path of ['/', '/servicios', '/contacto']) {
    test(`los emoji de ${path} están ocultos a los lectores de pantalla`, async ({ page }) => {
      await page.goto(path);
      const exposed = await page.evaluate(() => {
        // Emoji shown as pictures: default emoji presentation, or text symbols forced with VS16.
        const emoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent || ['SCRIPT', 'STYLE', 'TEMPLATE'].includes(parent.tagName)) continue;
          const text = node.textContent ?? '';
          if (emoji.test(text) && !parent.closest('[aria-hidden="true"]')) found.push(text.trim());
        }
        return found;
      });
      expect(exposed).toEqual([]);
    });
  }
});
