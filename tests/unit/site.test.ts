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
  it('publishes a search index', async () => {
    const index = await GET().json();
    expect(index).toHaveLength(TOOLS.length);
    expect(index[0]).toMatchObject({ title: TOOLS[0].title, url: toolUrl(TOOLS[0]) });
  });
});
