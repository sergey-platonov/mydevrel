const RAW_BASE = import.meta.env.BASE_URL ?? '/';

/** Base path without trailing slash ('' for root '/', '/repo' for '/repo/'). */
export const BASE_PREFIX = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/+$/, '');

/** Home URL with trailing slash ('/' or '/repo/'). */
export const HOME_URL = BASE_PREFIX ? `${BASE_PREFIX}/` : '/';

/**
 * Prefixes an internal root-relative path with Astro's configured BASE_URL.
 * Leaves external URLs and empty strings untouched.
 */
export function withBase(path: string): string {
  if (!path || /^(https?:|mailto:|tel:|data:)/i.test(path)) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PREFIX}${cleanPath}`;
}
