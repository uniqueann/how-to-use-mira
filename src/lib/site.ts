export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const REPO_URL = 'https://github.com/uniqueann/how-to-use-mira';
export const OFFICIAL_URL = 'https://mira.pro';
export const SITE_URL = 'https://how-to-use-mira.pages.dev';
export const MIRA_VERSION = '0.0.924';
export const LAST_UPDATED = '2026-12-25';

/**
 * Prepend the configured deployment basePath to an app-relative path.
 */
export function withBasePath(path: string): string {
  if (/^(https?:)?\/\//.test(path)) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!BASE_PATH) {
    return normalized;
  }

  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }

  return `${BASE_PATH}${normalized === '/' ? '/' : normalized}`;
}
