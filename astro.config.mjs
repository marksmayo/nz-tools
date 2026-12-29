import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'nz-tools.vercel.app';
export default defineConfig({
  site: process.env.SITE_URL ?? `https://${host}`,
  trailingSlash: 'always',
  integrations: [sitemap()],
  // Keep every script in its own file, so the Content-Security-Policy in vercel.json can ban inline scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});
