import { describe, it, expect } from 'vitest';
import {
  buildCanonical,
  truncate,
  slugify,
  formatDate,
  isValidEmail,
  buildPageTitle,
  stripTrailingSlash,
} from '../../src/utils/helpers';

describe('buildCanonical', () => {
  it('builds a full URL from pathname and base', () => {
    expect(buildCanonical('/servicios', 'https://www.belennoriegalogopeda.es')).toBe(
      'https://www.belennoriegalogopeda.es/servicios'
    );
  });

  it('handles root path', () => {
    expect(buildCanonical('/', 'https://www.belennoriegalogopeda.es')).toBe(
      'https://www.belennoriegalogopeda.es/'
    );
  });

  it('handles nested paths', () => {
    expect(buildCanonical('/blog/mi-articulo', 'https://www.belennoriegalogopeda.es')).toBe(
      'https://www.belennoriegalogopeda.es/blog/mi-articulo'
    );
  });
});

describe('stripTrailingSlash', () => {
  it('removes the trailing slash of a built page path', () => {
    expect(stripTrailingSlash('/servicios/')).toBe('/servicios');
  });

  it('leaves paths without a trailing slash unchanged', () => {
    expect(stripTrailingSlash('/blog/mi-articulo')).toBe('/blog/mi-articulo');
  });

  it('keeps the root path', () => {
    expect(stripTrailingSlash('/')).toBe('/');
  });
});

describe('truncate', () => {
  it('does not truncate strings within limit', () => {
    expect(truncate('Hola mundo', 50)).toBe('Hola mundo');
  });

  it('truncates and appends ellipsis', () => {
    const result = truncate('Esta es una descripción muy larga para SEO', 20);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(20);
  });

  it('returns string unchanged when exactly at limit', () => {
    expect(truncate('12345', 5)).toBe('12345');
  });
});

describe('slugify', () => {
  it('converts spaces to hyphens', () => {
    expect(slugify('Terapia del habla')).toBe('terapia-del-habla');
  });

  it('removes accents', () => {
    expect(slugify('Atención temprana')).toBe('atencion-temprana');
  });

  it('removes special characters', () => {
    expect(slugify('¿Qué es la disfagia?')).toBe('que-es-la-disfagia');
  });

  it('collapses multiple hyphens', () => {
    expect(slugify('habla  y  lenguaje')).toBe('habla-y-lenguaje');
  });

  it('lowercases the result', () => {
    expect(slugify('LOGOPEDA')).toBe('logopeda');
  });
});

describe('isValidEmail', () => {
  it('validates correct email addresses', () => {
    expect(isValidEmail('hola@belennoriegalogopeda.es')).toBe(true);
    expect(isValidEmail('user.name+tag@example.co.uk')).toBe(true);
  });

  it('rejects invalid email addresses', () => {
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('@nodomain.com')).toBe(false);
    expect(isValidEmail('missing@')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});

describe('buildPageTitle', () => {
  const site = 'Belén Noriega Logopeda';

  it('appends site name to page title', () => {
    expect(buildPageTitle('Servicios', site)).toBe('Servicios | Belén Noriega Logopeda');
  });

  it('returns just the site name when title is empty', () => {
    expect(buildPageTitle('', site)).toBe(site);
  });

  it('returns the given default title when title is empty', () => {
    expect(buildPageTitle('', site, 'Belén Noriega Mayo — Logopeda en Castellón')).toBe(
      'Belén Noriega Mayo — Logopeda en Castellón'
    );
  });

  it('still appends the site name when a default title is given', () => {
    expect(buildPageTitle('Servicios', site, 'Inicio')).toBe('Servicios | Belén Noriega Logopeda');
  });
});

describe('formatDate', () => {
  it('formats a date string in Spanish', () => {
    const result = formatDate('2024-11-10');
    expect(result).toContain('2024');
    expect(result).toContain('noviembre');
  });
});
