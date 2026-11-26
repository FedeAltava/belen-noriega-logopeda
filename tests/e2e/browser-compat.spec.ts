import { test, expect } from '@playwright/test';

test.describe('Compatibilidad entre navegadores', () => {
  test('las preguntas del FAQ usan un contenedor flex interno (WebKit ignora flex en <summary>)', async ({ page }) => {
    await page.goto('/faq');
    const summary = page.locator('.faq-item__question').first();
    await expect(summary).not.toHaveCSS('display', 'flex');
    await expect(summary.locator('> .faq-item__question-inner')).toHaveCSS('display', 'flex');
  });
});
