import { writeSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderOutput } from '../../src/lib/render';
import { defaultRaw, runTool, type Raw } from '../../src/lib/run';
import type { Field } from '../../src/lib/types';
import { byCategory } from '../../src/registry';

/** Every value a field might plausibly break on: both limits, zero, the middle, every option. */
function values(f: Field): string[] {
  switch (f.type) {
    case 'number': {
      const [lo, hi] = [f.min ?? -1e6, f.max ?? 1e9];
      const all = [lo, hi, 0, 1, (lo + hi) / 2, lo + (hi - lo) / 1000];
      return all.filter((n) => n >= lo && n <= hi).map((n) => String(f.integer ? Math.round(n) : n));
    }
    case 'select': return Object.keys(f.options);
    case 'multi': return ['', Object.keys(f.options).join(','), ...Object.keys(f.options)];
    case 'checkbox': return ['true', 'false'];
    case 'date': return ['0001-01-01', '1800-01-01', '1987-10-20', '2026-12-31', '2028-02-29', '2200-12-31', '9999-12-31'];
    case 'time': return ['00:00', '12:00', '23:59'];
    default: return [f.default, 'x', '0', '1, 2, 3', 'a\nb\n\nc', '🥝 kiwi <b>', '9'.repeat(400)];
  }
}
/** Small seeded generator, so a failure is the same failure on every run. */
const random = (seed: number) => () => {
  seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
  return seed / 2_147_483_648;
};
const only = process.env.CAT;

for (const topic of byCategory.filter((c) => !only || c.id === only)) {
  describe(`limits: ${topic.id}`, () => {
    for (const tool of topic.tools) {
      // Room for a busy computer. Each single run still has its own one second limit below.
      it(tool.slug, { timeout: 20_000 }, () => {
        if (process.env.TRACE) writeSync(2, `${tool.slug}\n`);
        const fields = Object.entries(tool.inputs);
        const start: Raw = Object.fromEntries(fields.map(([id, f]) => [id, defaultRaw(f)]));
        const next = random(tool.slug.length * 7919);
        const pick = (list: string[]) => list[Math.floor(next() * list.length)];
        const tries: Raw[] = [
          ...fields.flatMap(([id, f]) => values(f).map((v) => ({ ...start, [id]: v }))),
          ...Array.from({ length: 80 }, () => Object.fromEntries(fields.map(([id, f]) => [id, next() < 0.4 ? start[id] : pick(values(f))]))),
        ];
        const problems = new Set<string>();
        for (const raw of tries) {
          const changed = JSON.stringify(Object.fromEntries(Object.entries(raw).filter(([k, v]) => v !== start[k]))).slice(0, 300);
          const began = performance.now();
          try {
            const run = runTool(tool, raw);
            if (run.ok) {
              const shown = renderOutput(run.output);
              const bad = /NaN|Infinity|∞|undefined|\bnull\b|\[object|-\$0(\.00)?(?![.\d])|\d+(,\d{3}){8}/.exec(shown.replace(/<[^>]+>/g, ' ').replace(/9{30,}/g, '')) ?? /(x|y|width|height|points)="[^"]*(NaN|Infinity|-?\d+e)/.exec(shown);
              if (bad) problems.add(`"${bad[0].slice(0, 60)}" for ${changed}`);
              if (/(width|height)="-/.test(shown)) problems.add(`negative bar for ${changed}`);
              if (shown.length > 1_500_000) problems.add(`${shown.length} characters for ${changed}`);
              const labels = run.output.results.map((r) => r.label);
              if (new Set(labels).size !== labels.length) problems.add(`repeated label for ${changed}`);
            }
          } catch (e) {
            problems.add(`threw ${e} for ${changed}`);
          }
          if (performance.now() - began > 1000) problems.add(`slow for ${changed}`);
          if (problems.size > 4) break;
        }
        expect([...problems]).toEqual([]);
      });
    }
  });
}
