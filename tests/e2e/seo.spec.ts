import { test, expect, type Page } from '@playwright/test';
import { CONTACT, SITE } from '../../src/data/site';

type JsonLdNode = Record<string, unknown> & { '@type'?: string | string[] };

/** Reads the page's JSON-LD scripts, asserting there is exactly one. */
async function readJsonLd(page: Page): Promise<Record<string, unknown>> {
  const scripts = page.locator('script[type="application/ld+json"]');
  await expect(scripts).toHaveCount(1);
  return JSON.parse((await scripts.textContent()) ?? '');
}

/** Returns the schema nodes, whether the document is a single node or an @graph. */
function nodesOf(data: Record<string, unknown>): JsonLdNode[] {
  return Array.isArray(data['@graph']) ? (data['@graph'] as JsonLdNode[]) : [data as JsonLdNode];
}

function findNode(nodes: JsonLdNode[], type: string): JsonLdNode | undefined {
  return nodes.find((node) => [node['@type']].flat().includes(type));
}

/** Reads width and height from the first SOF marker of a JPEG file. */
function jpegSize(bytes: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isStartOfFrame) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error('No SOF marker found');
}

const digits = (phone: string) => phone.replace(/[^\d+]/g, '');

test.describe('SEO — imagen Open Graph', () => {
  test('la imagen OG por defecto existe y mide 1200×630', async ({ page, request }) => {
    await page.goto('/');
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toBe(`${SITE.url}/og-default.jpg`);
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /Belén Noriega/);

    // The meta points to the production domain, so fetch the same path from the local server.
    const response = await request.get(new URL(ogImage!).pathname);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/jpeg');
    const body = await response.body();
    expect(body.length).toBeLessThan(200 * 1024);
    expect(jpegSize(body)).toEqual({ width: 1200, height: 630 });
  });
});

test.describe('SEO — datos estructurados', () => {
  test('el JSON-LD de la home usa el teléfono, el email y el LinkedIn del sitio', async ({ page }) => {
    await page.goto('/');
    const business = findNode(nodesOf(await readJsonLd(page)), 'MedicalBusiness');
    expect(business).toBeDefined();
    expect(business!['@type']).toEqual(expect.arrayContaining(['MedicalBusiness', 'LocalBusiness']));
    expect(digits(String(business!.telephone))).toBe(digits(CONTACT.phone));
    expect(business!.email).toBe(CONTACT.email);
    expect(business!.sameAs).toContain(CONTACT.linkedin);
    expect(business!.image).toBe(`${SITE.url}/og-default.jpg`);

    // The visible contact links show the same data.
    await expect(page.getByRole('contentinfo').locator('a[href^="tel:"]')).toHaveAttribute(
      'href',
      `tel:${CONTACT.phone}`,
    );
    await expect(page.getByRole('contentinfo').locator('a[href^="mailto:"]')).toHaveAttribute(
      'href',
      `mailto:${business!.email}`,
    );
  });

  test('la FAQ combina el negocio y las 9 preguntas visibles en un solo JSON-LD', async ({ page }) => {
    await page.goto('/faq');
    const data = await readJsonLd(page);
    expect(data['@context']).toBe('https://schema.org');
    const nodes = nodesOf(data);
    expect(findNode(nodes, 'MedicalBusiness')).toBeDefined();

    const faqPage = findNode(nodes, 'FAQPage');
    expect(faqPage).toBeDefined();
    const entities = faqPage!.mainEntity as Array<{
      '@type': string;
      name: string;
      acceptedAnswer: { '@type': string; text: string };
    }>;

    const items = page.locator('details.faq-item');
    await expect(items).toHaveCount(9);
    const visible = await items.evaluateAll((els) =>
      els.map((el) => ({
        // The first span holds the question; the second one is the decorative "+" icon.
        question: el.querySelector('.faq-item__question-inner > span:first-child')!.textContent!.trim(),
        answer: el.querySelector('.faq-item__answer')!.textContent!.trim(),
      })),
    );
    expect(entities).toHaveLength(visible.length);
    entities.forEach((entity, i) => {
      expect(entity['@type']).toBe('Question');
      expect(entity.name).toBe(visible[i].question);
      expect(entity.acceptedAnswer['@type']).toBe('Answer');
      expect(entity.acceptedAnswer.text).toBe(visible[i].answer);
    });
  });

  for (const path of ['/', '/faq']) {
    test(`${path} no tiene microdatos FAQPage ni Review inválidos`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('[itemtype*="FAQPage"]')).toHaveCount(0);
      await expect(page.locator('[itemtype*="Review"]')).toHaveCount(0);
      await expect(page.locator('main [itemprop]')).toHaveCount(0);
    });
  }
});

test.describe('SEO — títulos y descripciones', () => {
  const staticPages = [
    '/',
    '/servicios',
    '/sobre-mi',
    '/blog',
    '/faq',
    '/contacto',
    '/aviso-legal',
    '/politica-privacidad',
    '/cookies',
  ];

  test('cada página tiene un título de 60 caracteres como máximo y una descripción de 70 a 160', async ({
    page,
  }) => {
    await page.goto('/blog');
    const posts = await page
      .locator('.post-card__link')
      .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute('href')!))]);
    expect(posts.length).toBeGreaterThan(0);

    const failures: string[] = [];
    for (const path of [...staticPages, ...posts]) {
      await page.goto(path);
      const title = await page.title();
      const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      if (title.length > 60) failures.push(`${path} title ${title.length}: ${title}`);
      if (description.length < 70 || description.length > 160) {
        failures.push(`${path} description ${description.length}: ${description}`);
      }
    }
    expect(failures).toEqual([]);
  });
});

test.describe('SEO — favicon', () => {
  test('enlaza favicon.ico además del SVG', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="icon"][href="/favicon.svg"]')).toHaveCount(1);
    await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveAttribute('sizes', '32x32');
    expect((await request.get('/favicon.ico')).status()).toBe(200);
  });
});
