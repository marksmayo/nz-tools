import { describe, expect, it } from 'vitest';
import { fingerprints, refresh, saved } from '../../scripts/updated';
import { changedSince, findKey, submit } from '../../scripts/indexnow';
import { EXAMPLES } from '../../src/data/examples';
import { CATEGORIES } from '../../src/data/categories';
import { QUESTIONS } from '../../src/data/questions';
import { examples, isTimeless, onDay, say } from '../../src/lib/examples';
import { today } from '../../src/lib/dates';
import { defineTool, ToolError, type Fields, type Tool } from '../../src/lib/types';
import { TOOLS } from '../../src/registry';

const make = (inputs: Fields, run: (v: Record<string, unknown>) => string, extra: Partial<Tool> = {}) => defineTool({
  slug: 'x', category: 'y', title: 'X', summary: 's', keywords: [], how: [], inputs,
  run: (v) => ({ results: [{ label: 'Answer', value: run(v) }] }), ...extra,
}) as unknown as Tool;
const amount = { type: 'number', label: 'Amount', default: 100, prefix: '$' } as const;

describe('worked examples', () => {
  it('varies one input and says what the others were', () => {
    const e = examples(make({ a: amount, r: { type: 'number', label: 'Rate', default: 5, suffix: '% a year' }, hid: { type: 'number', label: 'H', default: 1, showIf: { field: 'r', in: ['9'] } } }, (v) => `$${Number(v.a) * 2}`))!;
    expect(e.table).toEqual({ caption: 'Answer by amount', head: ['Amount', 'Answer'], rows: [['$50', '$100'], ['$75', '$150'], ['$100', '$200'], ['$150', '$300'], ['$200', '$400']] });
    expect(e.given).toEqual(['Rate: 5% a year']);
  });
  it('stays inside the limits of the input, and skips values with no answer', () => {
    const run = (v: Record<string, unknown>) => { if (v.a === 75) throw new ToolError('no'); return String(v.a); };
    expect(examples(make({ a: { ...amount, min: 60, max: 150 } }, run))).toBeUndefined();
    expect(examples(make({ a: { ...amount, min: 40 } }, run))!.table.rows.map((r) => r[0])).toEqual(['$50', '$100', '$150', '$200']);
  });
  it('uses a choice when no number changes the answer', () => {
    const e = examples(make({ a: amount, s: { type: 'select', label: 'Kind', options: { p: 'Pine', q: 'Gum', r: 'Rimu' }, default: 'p' } }, (v) => `is ${v.s}`))!;
    expect(e.table.rows).toEqual([['Pine', 'is p'], ['Gum', 'is q'], ['Rimu', 'is r']]);
  });
  it('leaves out anything that would go out of date, is private, or would not fit', () => {
    expect(isTimeless(make({ a: amount }, () => today()))).toBe(false);
    expect(examples(make({ a: amount }, (v) => `${v.a} ${today()}`))).toBeUndefined();
    expect(examples(make({ d: { type: 'date', label: 'D', default: 'today' } }, () => 'x'))).toBeUndefined();
    expect(isTimeless(make({ d: { type: 'date', label: 'D', default: 'today' } }, () => 'x'))).toBe(false);
    expect(examples(make({ a: amount }, String, { sensitive: true }))).toBeUndefined();
    expect(examples(make({ a: amount }, (v) => `${v.a}`.padEnd(40, '.')))).toBeUndefined();
  });
  it('puts the clock back', () => {
    expect(onDay('2031-05-06', () => [today(), new Date(0).getTime(), Date.now()])).toEqual(['2031-05-06', 0, Date.UTC(2031, 4, 6)]);
    expect(() => onDay('2031-05-06', () => { throw new Error('x'); })).toThrow('x');
    expect(new Date().getFullYear()).not.toBe(2031);
  });
  it('writes inputs the way people do', () => {
    const f = { type: 'number', label: 'L', default: 1 } as const;
    expect(say({ ...f, prefix: '$' }, '2.5')).toBe('$2.50');
    expect(say({ ...f, prefix: '$', suffix: 'a week' }, '1200')).toBe('$1,200 a week');
    expect(say({ ...f, suffix: 'days' }, '1')).toBe('1 day');
    expect(say({ ...f, suffix: '°C' }, '1')).toBe('1°C');
    expect(say(f, '1')).toBe('1');
    expect(say({ type: 'checkbox', label: 'C', default: true }, 'true')).toBe('Yes');
    expect(say({ type: 'checkbox', label: 'C', default: true }, 'false')).toBe('No');
    expect(say({ type: 'multi', label: 'M', options: { a: 'A', b: 'B' }, default: [] }, 'a,b')).toBe('A, B');
    expect(say({ type: 'multi', label: 'M', options: { a: 'A' }, default: [] }, '')).toBe('None');
    expect(say({ type: 'time', label: 'T', default: '06:00' }, '06:00')).toBe('06:00');
  });
  it('every hand-picked example still points at a real input and makes a table', () => {
    for (const [slug, pick] of Object.entries(EXAMPLES)) {
      const tool = TOOLS.find((t) => t.slug === slug);
      expect(tool, slug).toBeDefined();
      if (pick) expect(examples(tool!)?.table.head[0], slug).toBe(tool!.inputs[pick.field].label);
    }
  });
  it('most tools have one, and none has a broken value', () => {
    const all = TOOLS.flatMap((t) => { const e = examples(t); return e ? [{ slug: t.slug, text: JSON.stringify(e) }] : []; });
    expect(all.length).toBeGreaterThan(300);
    expect(all.filter((e) => /NaN|Infinity|undefined|null/.test(e.text)).map((e) => e.slug)).toEqual([]);
  }, 30_000);
});
describe('topic questions', () => {
  it('has four for every topic, each answered by a tool in that topic', () => {
    expect(Object.keys(QUESTIONS).sort()).toEqual(CATEGORIES.map((c) => c.id).sort());
    for (const [topic, list] of Object.entries(QUESTIONS)) {
      expect(new Set(list.map(([, slug]) => slug)).size, topic).toBe(4);
      for (const [q, slug] of list) {
        expect(q.endsWith('?'), q).toBe(true);
        expect(TOOLS.some((t) => t.slug === slug && t.category === topic), `${topic}/${slug}`).toBe(true);
      }
    }
  });
});
describe('telling other search engines', () => {
  const waits: number[] = [];
  const wait = async (ms: number) => waits.push(ms);
  it('tries again when refused, and stops once accepted', async () => {
    const answers = [new Response('key not checked yet', { status: 403 }), new Response(null, { status: 202 })];
    waits.length = 0;
    expect(await submit(async () => answers.shift()!, wait)).toBeUndefined();
    expect(answers).toHaveLength(0);
    expect(waits).toEqual([30_000]);
  });
  it('says what went wrong when it gives up', async () => {
    waits.length = 0;
    expect(await submit(async () => new Response('bad\n key', { status: 403 }), wait)).toBe('403 bad key');
    expect(waits).toEqual([30_000, 60_000, 90_000]);
    expect(await submit(async () => { throw new Error('offline'); }, wait, 1)).toBe('Error: offline');
  });
});
describe('dates pages changed', () => {
  it('are up to date (if this fails, run: npm run dates)', () => {
    expect(Object.fromEntries(Object.entries(saved()).map(([id, v]) => [id, v.hash]))).toEqual(fingerprints());
  });
  it('only move for tools that changed', () => {
    const old = { a: { hash: '1', date: '2026-01-01' }, b: { hash: '2', date: '2026-01-01' }, gone: { hash: '3', date: '2026-01-01' } };
    expect(refresh(old, { a: '1', b: 'new', c: '4' }, '2026-06-01')).toEqual({
      a: { hash: '1', date: '2026-01-01' }, b: { hash: 'new', date: '2026-06-01' }, c: { hash: '4', date: '2026-06-01' },
    });
  });
  it('decide which pages other search engines hear about', () => {
    const url = (loc: string, date?: string) => `<url><loc>${loc}</loc>${date ? `<lastmod>${date}T00:00:00.000Z</lastmod>` : ''}</url>`;
    expect(changedSince(url('/a', '2026-01-01') + url('/b', '2026-02-02') + url('/c'), '2026-02-01')).toEqual(['/b']);
    expect(findKey(['og.png', `${'0a'.repeat(16)}.txt`])).toBe('0a'.repeat(16));
  });
});
