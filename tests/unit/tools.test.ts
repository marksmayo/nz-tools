import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../src/data/categories';
import { renderOutput } from '../../src/lib/render';
import { defaultRaw, isShown, runTool, type Raw } from '../../src/lib/run';
import type { Cases, Tool } from '../../src/lib/types';

/** Set CAT=<category> to test one category. */
const only = process.env.CAT;
const tools = import.meta.glob<{ default: Tool }>('../../src/tools/*/*.ts');
const cases = import.meta.glob<{ default: Cases }>('../cases/*.ts');

for (const { id } of CATEGORIES.filter((c) => !only || c.id === only)) {
  const load = cases[`../cases/${id}.ts`];
  if (!load) continue;
  const all = (await load()).default;
  const files = Object.keys(tools).filter((p) => p.includes(`/tools/${id}/`));

  describe(id, () => {
    it('has cases for exactly the tools that exist', () => {
      expect(Object.keys(all).sort()).toEqual(files.map((p) => p.split('/').pop()!.replace('.ts', '')).sort());
    });
    for (const path of files) {
      const slug = path.split('/').pop()!.replace('.ts', '');
      describe(slug, async () => {
        const tool = (await tools[path]()).default;
        it('is well formed', () => {
          expect(tool.slug).toBe(slug);
          expect(tool.category).toBe(id);
          expect(tool.summary.length).toBeLessThanOrEqual(160);
          expect(tool.summary.length).toBeGreaterThanOrEqual(40);
          expect(tool.keywords.length).toBeGreaterThanOrEqual(2);
          expect(tool.how.length).toBeGreaterThanOrEqual(1);
          expect(all[slug].length).toBeGreaterThanOrEqual(2);
          for (const c of all[slug]) {
            expect(c.why.length).toBeGreaterThan(10);
            expect(Object.keys(tool.inputs)).toEqual(expect.arrayContaining(Object.keys(c.in)));
            const raw: Raw = Object.fromEntries(Object.entries(tool.inputs).map(([k, f]) => [k, c.in[k] ?? defaultRaw(f)]));
            for (const [k, f] of Object.entries(tool.inputs)) {
              if (!isShown(f, raw)) {
                expect(c.in, `"${k}" is hidden here, so nobody could type in it`).not.toHaveProperty(k);
                continue;
              }
              if (f.type === 'date' && f.default === 'today') expect(c.in, `case must set date "${k}"`).toHaveProperty(k);
            }
          }
        });
        it('gives an answer for the values the page opens with', () => {
          const run = runTool(tool, {});
          if (!run.ok) throw new Error(`defaults fail: ${run.message} ${JSON.stringify(run.fields)}`);
          const labels = run.output.results.map((r) => r.label);
          expect(new Set(labels).size).toBe(labels.length);
          expect(renderOutput(run.output)).not.toMatch(/NaN|Infinity|undefined/);
          for (const t of run.output.tables ?? []) {
            expect(t.head.every((h) => h.trim() !== ''), `every column of "${t.caption}" needs a heading`).toBe(true);
            for (const r of t.rows) expect(r).toHaveLength(t.head.length);
          }
          for (const c of run.output.charts ?? []) {
            expect(c.series.length).toBeLessThanOrEqual(4);
            for (const s of c.series) expect(s.values).toHaveLength(c.labels.length);
          }
        });
        all[slug]?.forEach((c, i) => it(`case ${i + 1}: ${c.why.slice(0, 80)}`, () => {
          const run = runTool(tool, c.in);
          if (c.error !== undefined) {
            expect(run.ok).toBe(false);
            if (!run.ok) expect(`${run.message} ${Object.values(run.fields).join(' ')}`).toContain(c.error);
            return;
          }
          if (!run.ok) throw new Error(`${run.message} ${JSON.stringify(run.fields)}`);
          const got = Object.fromEntries(run.output.results.map((r) => [r.label, r.value]));
          expect(got).toMatchObject(c.out!);
          if (c.note !== undefined) expect((run.output.notes ?? []).join(' ')).toContain(c.note);
          expect(renderOutput(run.output)).not.toMatch(/NaN|Infinity|undefined/);
        }));
      });
    }
  });
}
