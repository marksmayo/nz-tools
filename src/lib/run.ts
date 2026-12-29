import { isIsoDate, today } from './dates';
import { ToolError, type Field, type Fields, type Output, type Tool, type Values } from './types';

export type Raw = Record<string, string>;
export type RunResult =
  | { ok: true; output: Output }
  | { ok: false; fields: Record<string, string>; message: string };

/** The raw string an input holds when the page first loads. */
export function defaultRaw(field: Field): string {
  if (field.type === 'multi') return field.default.join(',');
  if (field.type === 'date' && field.default === 'today') return today();
  return String(field.default);
}
export const isShown = (field: Field, raw: Raw) =>
  !field.showIf || field.showIf.in.includes(raw[field.showIf.field]);

type Parsed = { value: unknown } | { error: string };
export function parseField(field: Field, raw: string): Parsed {
  switch (field.type) {
    case 'number': {
      const text = raw.replace(/[,\s$]/g, '');
      const n = Number(text);
      if (text === '' || !Number.isFinite(n)) return { error: 'Enter a number' };
      if (field.integer && !Number.isInteger(n)) return { error: 'Enter a whole number' };
      if (field.min !== undefined && n < field.min) return { error: `Must be ${field.min} or more` };
      if (field.max !== undefined && n > field.max) return { error: `Must be ${field.max} or less` };
      return { value: n };
    }
    case 'select':
      return Object.hasOwn(field.options, raw) ? { value: raw } : { error: 'Choose an option' };
    case 'multi':
      return { value: raw.split(',').filter((k) => Object.hasOwn(field.options, k)) };
    case 'checkbox':
      return { value: raw === 'true' };
    case 'date':
      if (!isIsoDate(raw)) return { error: 'Enter a valid date' };
      // A half-typed year such as 0002 is a valid date, but never the one that was meant.
      return raw >= '1800' && raw < '2201' ? { value: raw } : { error: 'Enter a year from 1800 to 2200' };
    case 'time':
      return /^([01]\d|2[0-3]):[0-5]\d$/.test(raw) ? { value: raw } : { error: 'Enter a valid time' };
    default:
      return raw.trim() === '' && !field.optional ? { error: 'Enter some text' } : { value: raw };
  }
}
/** Validate raw form strings, then run the tool. Missing keys fall back to defaults. */
export function runTool<I extends Fields>(tool: Tool<I>, input: Raw): RunResult {
  const raw: Raw = {};
  for (const [id, field] of Object.entries(tool.inputs)) raw[id] = input[id] ?? defaultRaw(field);
  const values: Record<string, unknown> = {};
  const fields: Record<string, string> = {};
  for (const [id, field] of Object.entries(tool.inputs)) {
    const parsed = parseField(field, isShown(field, raw) ? raw[id] : defaultRaw(field));
    if ('error' in parsed) fields[id] = parsed.error;
    else values[id] = parsed.value;
  }
  if (Object.keys(fields).length > 0) {
    return { ok: false, fields, message: 'Check the highlighted fields.' };
  }
  try {
    return { ok: true, output: tool.run(values as Values<I>) };
  } catch (e) {
    if (e instanceof ToolError) return { ok: false, fields: {}, message: e.message };
    throw e;
  }
}
