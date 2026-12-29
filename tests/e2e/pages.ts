import type { APIRequestContext } from '@playwright/test';

/** One of each kind of page. */
export const KINDS = ['/', '/tools/', '/about/', '/privacy/', '/mortgages/', '/tax-pay/paye-calculator/', '/mortgages/mortgage-repayment/'];

/** Paths of every page in the sitemap. */
export async function sitemapPaths(request: APIRequestContext): Promise<string[]> {
  const locs = async (path: string) => [...(await (await request.get(path)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]));
  const maps = await locs('/sitemap-index.xml');
  return (await Promise.all(maps.map((m) => locs(m.pathname)))).flat().map((u) => u.pathname);
}
