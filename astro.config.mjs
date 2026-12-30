import { readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'nz-tools-murex.vercel.app';
const updated = JSON.parse(readFileSync(new URL('./src/data/updated.json', import.meta.url), 'utf8'));
/** When a tool page, or the newest tool on a topic page, last changed. Other pages leave the date out rather than guess. */
const changed = (path) => {
  const id = path.slice(1, -1);
  return updated[id]?.date ?? Object.entries(updated).filter(([k]) => k.startsWith(`${id}/`)).map(([, v]) => v.date).sort().at(-1);
};
export default defineConfig({
  site: process.env.SITE_URL ?? `https://${host}`,
  trailingSlash: 'always',
  integrations: [sitemap({ serialize: (item) => ({ ...item, lastmod: changed(new URL(item.url).pathname) }) })],
  // Keep every script in its own file, so the Content-Security-Policy in vercel.json can ban inline scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});
