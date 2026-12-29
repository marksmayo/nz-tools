import type { APIContext } from 'astro';

export const GET = ({ site }: Pick<APIContext, 'site'>) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
