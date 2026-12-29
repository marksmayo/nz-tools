import type { SourceId } from '../data/sources';

interface Base {
  label: string;
  /** Short hint shown under the input. */
  help?: string;
  /** Only show (and validate) this field when another select/checkbox field has one of these raw values. */
  showIf?: { field: string; in: readonly string[] };
}
export interface NumberField extends Base {
  type: 'number';
  default: number;
  min?: number;
  max?: number;
  /** Whole numbers only. */
  integer?: boolean;
  /** Text shown before the input, e.g. "$". */
  prefix?: string;
  /** Text shown after the input, e.g. "km". */
  suffix?: string;
}
export interface SelectField extends Base {
  type: 'select';
  options: Readonly<Record<string, string>>;
  default: string;
}
/** Raw value is a comma separated list of option keys. */
export interface MultiField extends Base {
  type: 'multi';
  options: Readonly<Record<string, string>>;
  default: readonly string[];
}
export interface CheckboxField extends Base {
  type: 'checkbox';
  default: boolean;
}
/** ISO yyyy-mm-dd. A default of "today" resolves in the visitor's browser. */
export interface DateField extends Base {
  type: 'date';
  default: string;
}
/** 24 hour HH:MM. */
export interface TimeField extends Base {
  type: 'time';
  default: string;
}
export interface TextField extends Base {
  type: 'text' | 'textarea';
  default: string;
  /** Hide what is typed. */
  masked?: boolean;
  optional?: boolean;
}
export type Field =
  | NumberField | SelectField | MultiField | CheckboxField | DateField | TimeField | TextField;
export type Fields = Readonly<Record<string, Field>>;

type Val<F> = F extends { type: 'number' } ? number
  : F extends { type: 'checkbox' } ? boolean
  : F extends { type: 'select'; options: infer O } ? keyof O & string
  : F extends { type: 'multi'; options: infer O } ? (keyof O & string)[]
  : string;
export type Values<I extends Fields> = { -readonly [K in keyof I]: Val<I[K]> };

export interface Result {
  label: string;
  value: string;
}
export interface Table {
  caption: string;
  head: string[];
  rows: string[][];
}
export interface Chart {
  type: 'line' | 'bar' | 'stacked';
  title: string;
  /** Category or x-axis labels. Every series has one value per label. */
  labels: string[];
  series: { name: string; values: number[] }[];
  xLabel?: string;
  /** How to print y values. */
  format?: 'money' | 'number' | 'percent';
  /** Unit appended to y values, e.g. "kWh". */
  unit?: string;
}
export interface Output {
  /** The first result is the headline answer. Labels must be unique. */
  results: Result[];
  tables?: Table[];
  charts?: Chart[];
  notes?: string[];
}
export interface Tool<I extends Fields = Fields> {
  slug: string;
  category: string;
  title: string;
  /** One sentence, under 160 characters: used as the meta description. */
  summary: string;
  /** Phrases a New Zealander would search for. */
  keywords: string[];
  inputs: I;
  /** Inputs are sensitive (passwords, ID numbers): no link sharing. */
  sensitive?: boolean;
  /** Plain-English explanation of the method, one paragraph per entry. */
  how: string[];
  sources?: SourceId[];
  run: (v: Values<I>) => Output;
}
/** Throw from run() when a combination of valid inputs has no answer. The message is shown to the visitor. */
export class ToolError extends Error {}

export function defineTool<const I extends Fields>(tool: Tool<I>): Tool<I> {
  return tool;
}
/** A worked example. It drives both the unit test and the browser test. */
export interface Case {
  in: Record<string, string>;
  /** Result label -> exact text expected on the page. */
  out?: Record<string, string>;
  /** Text expected in the notes under the result. */
  note?: string;
  /** Text expected in the error message instead of a result. */
  error?: string;
  /** Working that derives the expected value independently of the code. */
  why: string;
}
export type Cases = Record<string, Case[]>;
