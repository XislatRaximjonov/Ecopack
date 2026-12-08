/**
 * Public address of the site, for canonical links and the sitemap. Set
 * NEXT_PUBLIC_SITE_URL in production; the fallback is only for local runs.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
