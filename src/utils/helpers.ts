/**
 * Utility functions — SEO and general helpers
 */

/** Build a canonical URL from a pathname */
export function buildCanonical(pathname: string, baseUrl: string): string {
  const url = new URL(pathname, baseUrl);
  return url.href;
}

/** Remove trailing slashes from a pathname, keeping the root path "/" */
export function stripTrailingSlash(pathname: string): string {
  const stripped = pathname.replace(/\/+$/, '');
  return stripped === '' ? '/' : stripped;
}

/** Truncate a string to maxLen chars, appending ellipsis if needed */
export function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 3).trimEnd() + '…';
}

/** Slugify a string for use in URLs */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

/** Format a date as a localized Spanish string */
export function formatDate(dateStr: string, locale = 'es-ES'): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Validate an email address */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Build a page title; an empty title falls back to defaultTitle (the site name by default) */
export function buildPageTitle(title: string, siteName: string, defaultTitle = siteName): string {
  if (!title) return defaultTitle;
  return `${title} | ${siteName}`;
}
