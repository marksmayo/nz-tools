/**
 * The date each tool last changed, for the page, the sitemap and structured data.
 * A tool changes when its own file does, or when a source it uses gets a new date.
 * Run `npm run dates` after changing a tool. A unit test fails if you forget.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SOURCES } from '../src/data/sources.ts';

export type Updated = Record<string, { hash: string; date: string }>;
const file = new URL('../src/data/updated.json', import.meta.url);
const root = new URL('../src/tools/', import.meta.url);

export function fingerprints(): Record<string, string> {
  const found: Record<string, string> = {};
  for (const topic of readdirSync(root).sort()) {
    for (const name of readdirSync(new URL(`${topic}/`, root)).sort()) {
      const text = readFileSync(new URL(`${topic}/${name}`, root), 'utf8');
      const list = /\bsources: \[([^\]]*)\]/.exec(text)?.[1] ?? '';
      const sources = [...list.matchAll(/'([^']+)'/g)].map((m) => SOURCES[m[1] as keyof typeof SOURCES]);
      found[`${topic}/${name.slice(0, -3)}`] = createHash('sha256').update(text + JSON.stringify(sources)).digest('hex').slice(0, 12);
    }
  }
  return found;
}
/** Keep the date of anything that has not changed. */
export const refresh = (old: Updated, now: Record<string, string>, today: string): Updated =>
  Object.fromEntries(Object.entries(now).map(([id, hash]) => [id, old[id]?.hash === hash ? old[id] : { hash, date: today }]));
export const saved = (): Updated => JSON.parse(readFileSync(file, 'utf8'));

if (process.argv[1]?.endsWith('updated.ts')) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date());
  const next = refresh(saved(), fingerprints(), today);
  writeFileSync(file, `{\n${Object.entries(next).map(([id, v]) => `  ${JSON.stringify(id)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
}
