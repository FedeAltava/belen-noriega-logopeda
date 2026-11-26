import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');

// .badge background: rgba(212, 132, 106, 0.15) composited over --color-peach.
const BADGE_BACKGROUND = '#f0c9ba';
const WHITE = '#ffffff';

function resolve(color: string): string {
  if (color.startsWith('#')) return color;
  const match = css.match(new RegExp(`--${color}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`Token --${color} is not defined in global.css`);
  return match[1];
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('color contrast (WCAG AA, 4.5:1 for normal text)', () => {
  it.each([
    ['primary button text', WHITE, 'color-primary'],
    ['primary text on surface', 'color-primary', 'color-surface'],
    ['primary text on cream', 'color-primary', 'color-cream'],
    ['primary text on warm white', 'color-primary', 'color-warm-white'],
    ['badge text', 'color-primary-dark', BADGE_BACKGROUND],
    ['light text on surface', 'color-text-light', 'color-surface'],
    ['light text on cream', 'color-text-light', 'color-cream'],
    ['footer muted text', 'color-text-inverse-muted', 'color-text'],
    ['form error text', 'color-error', 'color-surface'],
  ])('%s', (_label, foreground, background) => {
    expect(contrastRatio(resolve(foreground), resolve(background))).toBeGreaterThanOrEqual(4.5);
  });
});
