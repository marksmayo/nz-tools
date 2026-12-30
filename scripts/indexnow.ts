/**
 * Tell Bing and the other search engines in IndexNow (https://www.indexnow.org) which pages changed.
 * Google does not take part: it reads the dates in the sitemap. The key is public by design. It only
 * proves that whoever sends the list can also put a file on the site.
 */
import { readdirSync } from 'node:fs';

/** Addresses in a sitemap that changed on or after a day. */
export const changedSince = (xml: string, day: string): string[] =>
  [...xml.matchAll(/<url>(.*?)<\/url>/gs)].flatMap(([, url]) => {
    const loc = /<loc>(.*?)<\/loc>/.exec(url)?.[1];
    const date = /<lastmod>(.*?)<\/lastmod>/.exec(url)?.[1];
    return loc && date && date.slice(0, 10) >= day ? [loc] : [];
  });
export const findKey = (files: string[]) => files.find((f) => /^[0-9a-f]{32}\.txt$/.test(f))!.slice(0, -4);

if (process.argv[1]?.endsWith('indexnow.ts')) {
  const site = process.env.SITE_URL ?? 'https://nz-tools-murex.vercel.app';
  const day = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const urlList = changedSince(await (await fetch(`${site}/sitemap-0.xml`)).text(), day);
  if (urlList.length === 0) console.log('Nothing changed since', day);
  else {
    const key = findKey(readdirSync(new URL('../public/', import.meta.url)));
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
    });
    console.log(`Sent ${urlList.length} addresses: ${response.status}`);
    if (!response.ok) process.exit(1);
  }
}
