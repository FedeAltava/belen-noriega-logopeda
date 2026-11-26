import { test, expect } from '@playwright/test';

test.describe('Página de inicio', () => {
  test('carga correctamente y tiene el título correcto', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Belén Noriega/);
  });

  test('tiene el h1 con el texto del hero', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1');
    await expect(h1).toBeVisible();
    await expect(h1).toContainText('Encuentra tu voz');
  });

  test('el botón de CTA principal navega a /contacto', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Pedir cita' }).first().click();
    await expect(page).toHaveURL('/contacto');
  });

  test('muestra las 3 tarjetas de servicios', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('.service-card');
    await expect(cards).toHaveCount(3);
  });
});

test.describe('Menú móvil — inert + visibility', () => {
  test('el nav tiene inert en estado cerrado inicial', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const nav = page.locator('#main-nav');
    await expect(nav).toHaveAttribute('inert', '');
  });

  test('al abrir se elimina inert y se añade is-open', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const toggle = page.locator('#menu-toggle');
    const nav = page.locator('#main-nav');
    await toggle.click();
    await expect(nav).not.toHaveAttribute('inert');
    await expect(nav).toHaveClass(/is-open/);
  });

  test('al cerrar se elimina is-open y se vuelve a añadir inert', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const toggle = page.locator('#menu-toggle');
    const nav = page.locator('#main-nav');
    await toggle.click();
    await expect(nav).not.toHaveAttribute('inert');
    await toggle.click();
    await expect(nav).not.toHaveClass(/is-open/);
    await expect(nav).toHaveAttribute('inert', '');
  });

  test('el overlay cierra el menú también después de reabrirlo', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const toggle = page.locator('#menu-toggle');
    const nav = page.locator('#main-nav');
    const overlay = page.locator('#nav-overlay');
    for (let attempt = 0; attempt < 2; attempt++) {
      await toggle.click();
      await expect(nav).toHaveClass(/is-open/);
      await overlay.click({ position: { x: 10, y: 400 }, timeout: 3000 });
      await expect(nav).not.toHaveClass(/is-open/);
    }
  });

  test('al redimensionar a escritorio se elimina inert', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const nav = page.locator('#main-nav');
    await expect(nav).toHaveAttribute('inert', '');
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(nav).not.toHaveAttribute('inert');
  });

  test('los links del nav cerrado no son alcanzables por teclado (inert)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const nav = page.locator('#main-nav');
    await expect(nav).toHaveAttribute('inert', '');
    const navLinks = nav.locator('a');
    await expect(navLinks.first()).not.toBeFocused();
  });
});

test.describe('Navegación', () => {
  test('el header es visible en todas las páginas', async ({ page }) => {
    const pages = ['/', '/servicios', '/sobre-mi', '/faq', '/contacto', '/blog'];
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator('header')).toBeVisible();
    }
  });

  test('el link activo tiene aria-current=page', async ({ page }) => {
    await page.goto('/servicios');
    const activeLink = page.locator('a[aria-current="page"]');
    await expect(activeLink).toContainText('Servicios');
  });

  test('el menú móvil se abre y cierra', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const toggle = page.locator('#menu-toggle');
    const nav = page.locator('#main-nav');
    await expect(nav).not.toHaveClass(/is-open/);
    await toggle.click();
    await expect(nav).toHaveClass(/is-open/);
    await toggle.click();
    await expect(nav).not.toHaveClass(/is-open/);
  });
});

test.describe('Página de contacto — formulario', () => {
  test('muestra errores cuando se envía vacío', async ({ page }) => {
    await page.goto('/contacto');
    await page.locator('#submit-btn').click();
    await expect(page.locator('#name-error')).toContainText('nombre');
    await expect(page.locator('#email-error')).toContainText('correo');
  });

  test('valida el formato del email', async ({ page }) => {
    await page.goto('/contacto');
    await page.fill('#email', 'no-es-email');
    await page.locator('#submit-btn').click();
    await expect(page.locator('#email-error')).toContainText('válido');
  });

  test('envío correcto muestra mensaje de éxito', async ({ page }) => {
    await page.goto('/contacto');
    await page.fill('#name', 'Ana García');
    await page.fill('#email', 'ana@ejemplo.com');
    await page.fill('#message', 'Quiero información sobre atención temprana para mi hijo.');
    await page.check('#consent');
    await page.locator('#submit-btn').click();
    await expect(page.locator('#form-success')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Páginas legales', () => {
  const legalPages = [
    { link: 'Aviso legal', path: '/aviso-legal', heading: 'Aviso legal' },
    { link: 'Privacidad', path: '/politica-privacidad', heading: 'Política de privacidad' },
    { link: 'Cookies', path: '/cookies', heading: 'Política de cookies' },
  ];

  for (const { link, path, heading } of legalPages) {
    test(`el enlace "${link}" del footer abre ${path}`, async ({ page }) => {
      await page.goto('/');
      await page.getByRole('contentinfo').getByRole('link', { name: link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}/?$`));
      await expect(page.locator('h1')).toHaveText(heading);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    });
  }

  test('el enlace de consentimiento del formulario abre la política de privacidad', async ({ page }) => {
    const response = await page.goto('/contacto');
    expect(response?.status()).toBe(200);
    await page.locator('.contact-form-wrapper').getByRole('link', { name: 'política de privacidad' }).click();
    await expect(page.locator('h1')).toHaveText('Política de privacidad');
  });
});

test.describe('Blog', () => {
  test('cada enlace de artículo abre su página de detalle', async ({ page }) => {
    await page.goto('/blog');
    const cards = page.locator('.post-card');
    await expect(cards).toHaveCount(3);
    const posts = await cards.evaluateAll((els) =>
      els.map((el) => ({
        title: el.querySelector('.post-card__title')!.textContent!.trim(),
        hrefs: [...el.querySelectorAll('a')].map((a) => a.getAttribute('href')),
      })),
    );
    for (const { title, hrefs } of posts) {
      expect(new Set(hrefs).size).toBe(1);
      const response = await page.goto(hrefs[0]!);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('article .prose p').first()).toBeVisible();
    }
  });

  test('el índice mantiene los artículos ordenados del más reciente al más antiguo', async ({ page }) => {
    await page.goto('/blog');
    const dates = await page.locator('.post-card time').evaluateAll((els) =>
      els.map((el) => el.getAttribute('datetime')),
    );
    expect(dates).toEqual(['2024-11-10', '2024-10-22', '2024-09-15']);
  });

  test('el artículo enlaza de vuelta al blog', async ({ page }) => {
    await page.goto('/blog');
    await page.locator('.post-card__link').first().click();
    await page.getByRole('link', { name: 'Volver al blog' }).click();
    await expect(page).toHaveURL(/\/blog\/?$/);
  });
});

test.describe('Contraste de color', () => {
  const cases = [
    { path: '/', selector: '.hero__badge', token: '--color-primary-dark' },
    { path: '/contacto', selector: '.badge', token: '--color-primary-dark' },
    { path: '/', selector: '.footer__bottom', token: '--color-text-inverse-muted' },
    { path: '/contacto', selector: '.form-error', token: '--color-error' },
  ];

  for (const { path, selector, token } of cases) {
    test(`${selector} en ${path} usa ${token}`, async ({ page }) => {
      await page.goto(path);
      const [actual, expected] = await page.locator(selector).first().evaluate((el, name) => {
        const probe = document.createElement('span');
        probe.style.color = `var(${name})`;
        document.body.append(probe);
        const tokenColor = getComputedStyle(probe).color;
        probe.remove();
        return [getComputedStyle(el).color, tokenColor];
      }, token);
      expect(actual).toBe(expected);
    });
  }
});

test.describe('FAQ — acordeón', () => {
  test('las preguntas se abren y muestran la respuesta', async ({ page }) => {
    await page.goto('/faq');
    const firstQuestion = page.locator('details.faq-item').first();
    await expect(firstQuestion).not.toHaveAttribute('open');
    await firstQuestion.locator('summary').click();
    await expect(firstQuestion).toHaveAttribute('open');
    await expect(firstQuestion.locator('.faq-item__answer')).toBeVisible();
  });
});

test.describe('SEO y accesibilidad básica', () => {
  test('cada página tiene meta description', async ({ page }) => {
    const pages = ['/', '/servicios', '/sobre-mi', '/faq', '/contacto'];
    for (const path of pages) {
      await page.goto(path);
      const metaDesc = page.locator('meta[name="description"]');
      await expect(metaDesc).toHaveAttribute('content', /.{50,}/);
    }
  });

  test('cada página tiene canonical URL', async ({ page }) => {
    await page.goto('/');
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', /belennoriegalogopeda/);
  });

  test('tiene schema.org JSON-LD en home', async ({ page }) => {
    await page.goto('/');
    const schema = page.locator('script[type="application/ld+json"]');
    await expect(schema).toHaveCount(1);
    const content = await schema.textContent();
    expect(content).toContain('LocalBusiness');
    expect(content).toContain('Castellón');
  });

  test('las páginas legales no aparecen en el sitemap', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    expect(sitemap).toContain('/servicios/');
    for (const path of ['/aviso-legal', '/politica-privacidad', '/cookies']) {
      expect(sitemap).not.toContain(path);
    }
  });

  test('el footer tiene información de contacto', async ({ page }) => {
    await page.goto('/');
    // Testimonials also use <footer>, so target the site footer landmark.
    const footer = page.getByRole('contentinfo');
    await expect(footer).toBeVisible();
    await expect(footer).toContainText('Castellón');
  });
});
