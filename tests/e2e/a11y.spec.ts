import { test, expect, type Locator } from '@playwright/test';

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
