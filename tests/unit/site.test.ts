import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '../../src/data/sources';
import { GET } from '../../src/pages/search.json';
import { byCategory, related, TOOLS, toolUrl } from '../../src/registry';

describe('the site', () => {
  const planned: Record<string, string[]> = {};
  let category = '';
  for (const line of readFileSync('docs/catalogue.txt', 'utf8').split('\n')) {
    if (line.startsWith('# ')) planned[category = line.slice(2)] = [];
    else if (line) planned[category].push(line.split('|')[0]);
  }
  it('has every one of the 500 planned tools', () => {
    expect(TOOLS).toHaveLength(500);
    for (const c of byCategory) expect(c.tools.map((t) => t.slug).sort()).toEqual([...planned[c.id]].sort());
  });
  it('gives every tool its own title and summary', () => {
    expect(new Set(TOOLS.map((t) => t.title.toLowerCase())).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((t) => t.summary)).size).toBe(TOOLS.length);
  });
  it('links sources over https and suggests related tools', () => {
    for (const s of Object.values(SOURCES)) expect(s.url).toMatch(/^https:\/\//);
    for (const t of TOOLS) {
      expect(related(t)).toHaveLength(6);
      expect(related(t)).not.toContain(t);
    }
  });
  it('lists dropdown options in the order they were written', () => {
    // JavaScript moves whole-number keys to the front, so "3.5" would land after "10". Write "10.0" instead.
    const wrong = TOOLS.flatMap((t) => Object.entries(t.inputs).filter(([, f]) => {
      const keys = 'options' in f ? Object.keys(f.options).filter((k) => Number.isFinite(Number(k))) : [];
      const mixed = keys.some((k) => /^\d+$/.test(k)) && keys.some((k) => !/^\d+$/.test(k));
      return mixed && keys.some((k, i) => i > 0 && Number(k) < Number(keys[i - 1]));
    }).map(([id]) => `${t.slug}: ${id}`));
    expect(wrong).toEqual([]);
  });
  it('publishes a search index', async () => {
    const index = await GET().json();
    expect(index).toHaveLength(TOOLS.length);
    expect(index[0]).toMatchObject({ title: TOOLS[0].title, url: toolUrl(TOOLS[0]) });
  });
});
