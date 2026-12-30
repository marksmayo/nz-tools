import { EXAMPLES } from '../data/examples';
import { money, num } from './format';
import { defaultRaw, isShown, runTool, type Raw } from './run';
import type { Field, NumberField, Output, Table, Tool } from './types';

/** Run something as if it were another day. Build time only. */
export function onDay<T>(iso: string, run: () => T): T {
  const Real = globalThis.Date;
  const at = Real.parse(`${iso}T00:00:00Z`);
  globalThis.Date = class extends Real {
    constructor(...args: unknown[]) {
      super(...((args.length ? args : [at]) as [number]));
    }
    static override now() { return at; }
  } as DateConstructor;
  try {
    return run();
  } finally {
    globalThis.Date = Real;
  }
}
const starts = (tool: Tool): Raw => Object.fromEntries(Object.entries(tool.inputs).map(([id, f]) => [id, defaultRaw(f)]));
/** True when the starting answer is the same whatever day it is, so it can be written into the page. */
export function isTimeless(tool: Tool): boolean {
  if (Object.values(tool.inputs).some((f) => f.type === 'date' && f.default === 'today')) return false;
  const answers = ['2026-02-11', '2027-07-04', '2031-10-30'].map((d) => onDay(d, () => JSON.stringify(runTool(tool, starts(tool)))));
  return new Set(answers).size === 1;
}

/** What an input holds, in words: "$600,000", "30 years", "Fortnightly". */
export function say(f: Field, raw: string): string {
  if (f.type === 'number') {
    const n = Number(raw);
    if (f.prefix === '$' && !f.suffix) return money(n, Number.isInteger(n) ? 0 : 2);
    const tight = !f.suffix || /^[%°]/.test(f.suffix) ? '' : ' ';
    return `${f.prefix ?? ''}${num(n, 4)}${tight}${n === 1 ? (f.suffix ?? '').replace(/^(day|hour|week|month|year|minute|night|litre)s\b/, '$1') : f.suffix ?? ''}`;
  }
  if (f.type === 'select') return f.options[raw];
  if (f.type === 'multi') return raw.split(',').filter(Boolean).map((k) => f.options[k]).join(', ') || 'None';
  if (f.type === 'checkbox') return raw === 'true' ? 'Yes' : 'No';
  return raw;
}
/** Sensible amounts either side of the starting one. Bodies, rates and years vary less than dollars do. */
function around(f: NumberField): string[] {
  // Half an ordinary hourly rate would be under the minimum wage, so those only go up.
  const steps = f.prefix === '$' && /hour/i.test(`${f.label} ${f.suffix ?? ''}`) ? [1, 1.1, 1.25, 1.5, 2]
    : /^(cm|kg|mm|years?|%|°|hours?|months?|km\/h)/.test(f.suffix ?? '') ? [0.8, 0.9, 1, 1.1, 1.2] : [0.5, 0.75, 1, 1.5, 2];
  const whole = f.integer || (Number.isInteger(f.default) && f.default >= 10);
  const list = steps.map((s) => (s === 1 ? f.default : Number((f.default * s).toPrecision(4)))).map((n) => (whole ? Math.round(n) : n));
  return [...new Set(list)].filter((n) => n >= (f.min ?? -Infinity) && n <= (f.max ?? Infinity)).map(String);
}

export interface Examples { table: Table; given: string[] }
/** A table of answers for a few starting points, or undefined when a table would not help or would go out of date. */
export function examples(tool: Tool): Examples | undefined {
  const start = starts(tool);
  const shown = Object.entries(tool.inputs).filter(([, f]) => isShown(f, start));
  if (tool.sensitive || shown.some(([, f]) => ['text', 'textarea', 'date'].includes(f.type)) || !isTimeless(tool)) return undefined;
  const answer = (id: string, raw: string): Output | undefined => {
    const run = runTool(tool, { ...start, [id]: raw });
    return run.ok ? run.output : undefined;
  };
  const chosen = EXAMPLES[tool.slug];
  if (chosen === false) return undefined;
  const order = [...shown.filter(([, x]) => x.type === 'number'), ...shown.filter(([, x]) => x.type === 'select')];
  for (const [id, f] of chosen ? order.filter(([k]) => k === chosen.field) : order) {
    const tries = chosen?.values ? chosen.values.map(String) : f.type === 'number' ? around(f) : Object.keys((f as { options: object }).options).slice(0, 8);
    const rows = tries.flatMap((raw) => {
      const o = answer(id, raw);
      return o ? [{ raw, results: o.results }] : [];
    });
    if (rows.length < 3 || new Set(rows.map((r) => r.results[0].value)).size < 3) continue;
    // Only answers that every row has, and that fit in a table cell.
    const labels = rows[0].results.map((r) => r.label).filter((l) => l !== f.label && rows.every((row) => row.results.some((r) => r.label === l && r.value.length <= 28))).slice(0, 3);
    if (labels[0] !== rows[0].results[0].label) continue;
    return {
      table: {
        caption: `${labels[0]} by ${f.label.charAt(0).toLowerCase()}${f.label.slice(1)}`,
        head: [f.label, ...labels],
        rows: rows.map((row) => [say(f, row.raw), ...labels.map((l) => row.results.find((r) => r.label === l)!.value)]),
      },
      given: shown.filter(([k]) => k !== id).map(([k, x]) => `${x.label}: ${say(x, start[k])}`),
    };
  }
  return undefined;
}
