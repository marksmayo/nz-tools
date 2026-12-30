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

/** Try a few times: a new key is refused until they have fetched the key file. Returns what went wrong, or undefined. */
export async function submit(send: () => Promise<Response>, wait: (ms: number) => Promise<unknown>, tries = 4): Promise<string | undefined> {
  let problem = '';
  for (let i = 1; i <= tries; i++) {
    try {
      const response = await send();
      if (response.ok) return undefined;
      problem = `${response.status} ${(await response.text()).replace(/\s+/g, ' ').slice(0, 300)}`.trim();
    } catch (e) {
      problem = String(e);
    }
    if (i < tries) await wait(i * 30_000);
  }
  return problem;
}

if (process.argv[1]?.endsWith('indexnow.ts')) {
  const site = process.env.SITE_URL ?? 'https://nz-tools-murex.vercel.app';
  const day = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const key = findKey(readdirSync(new URL('../public/', import.meta.url)));
  let sent = 0;
  const problem = await submit(async () => {
    const sitemap = await fetch(`${site}/sitemap-0.xml`);
    if (!sitemap.ok) return sitemap;
    const urlList = changedSince(await sitemap.text(), day);
    sent = urlList.length;
    if (sent === 0) return new Response();
    return fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
    });
  }, (ms) => new Promise((done) => setTimeout(done, ms)));
  // A warning shows on the run's page in GitHub. Their outage is no reason to fail our checks.
  console.log(problem ? `::warning title=IndexNow refused the list::${problem}` : `Accepted: ${sent} changed since ${day}`);
}
