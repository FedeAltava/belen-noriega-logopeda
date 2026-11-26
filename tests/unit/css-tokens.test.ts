import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = new URL('../../src/', import.meta.url).pathname;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(astro|css)$/.test(entry.name) ? [path] : [];
  });
}

describe('CSS custom properties', () => {
  it('every var(--token) used in src is defined somewhere in src', () => {
    const sources = sourceFiles(SRC).map((file) => readFileSync(file, 'utf8'));
    const defined = new Set(sources.flatMap((css) => [...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1])));
    const used = new Set(sources.flatMap((css) => [...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1])));

    const undefinedTokens = [...used].filter((token) => !defined.has(token)).sort();
    expect(undefinedTokens).toEqual([]);
  });
});
