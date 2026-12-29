import { describe, expect, it } from 'vitest';
import { chartSvg, chartValue, niceStep } from '../../src/lib/chart';
import * as d from '../../src/lib/dates';
import * as fin from '../../src/lib/finance';
import * as fmt from '../../src/lib/format';
import { renderFields } from '../../src/lib/form';
import { bearing, compass, distanceKm } from '../../src/lib/geo';
import { renderOutput } from '../../src/lib/render';
import { defaultRaw, isShown, parseField, runTool } from '../../src/lib/run';
import { noonElevation, sunTimes } from '../../src/lib/sun';
import * as tax from '../../src/lib/tax';
import { nightLength, nzOffset, nzToUtc, zoneTime } from '../../src/lib/zones';
import { defineTool, ToolError, type Chart, type Fields } from '../../src/lib/types';
import { slugify, town, TOWN_OPTIONS, TOWNS } from '../../src/data/towns';

describe('format', () => {
  it('formats numbers, money and percentages', () => {
    expect(fmt.num(1234.5)).toBe('1,234.5');
    expect(fmt.num(1.005)).toBe('1.01');
    expect(fmt.num(-0.001)).toBe('0');
    expect(fmt.fixed(2)).toBe('2.00');
    expect(fmt.money(-1234.5)).toBe('-$1,234.50');
    expect(fmt.money(1234.5, 0)).toBe('$1,235');
    expect(fmt.money(-0.001)).toBe('$0.00');
    expect(fmt.pct(12.345)).toBe('12.35%');
    expect(fmt.num(1e-10)).toBe('0');
    expect(fmt.money(2e19, 0)).toBe('$20,000,000,000,000,000,000');
  });
  it('formats plurals and durations', () => {
    expect(fmt.plural(1, 'day')).toBe('1 day');
    expect(fmt.plural(2, 'day')).toBe('2 days');
    expect(fmt.plural(2, 'foot', 'feet')).toBe('2 feet');
    expect([fmt.hm(45), fmt.hm(60), fmt.hm(125)]).toEqual(['45 min', '1 h', '2 h 5 min']);
  });
  it('escapes HTML', () => expect(fmt.escapeHtml('<a b="c">&\'')).toBe('&#60;a b=&#34;c&#34;&#62;&#38;&#39;'));
});

describe('dates', () => {
  it('validates and adds dates', () => {
    expect(d.isIsoDate('2028-02-29')).toBe(true);
    expect(d.isIsoDate('2027-02-29')).toBe(false);
    expect(d.isIsoDate('0000-01-01')).toBe(false);
    expect(d.isIsoDate('nope')).toBe(false);
    expect(d.isIsoDate('2027-13-01')).toBe(false);
    expect(d.addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(d.addMonths('2027-01-15', -2)).toBe('2026-11-15');
    expect(d.diffDays('2026-12-28', '2027-01-01')).toBe(4);
    expect(d.longDate('2027-06-25')).toBe('Friday, 25 June 2027');
  });
  it('uses the New Zealand calendar day', () => {
    expect(d.today(new Date('2026-12-28T12:00:00Z'))).toBe('2026-12-29');
    expect(d.isIsoDate(d.today())).toBe(true);
  });
  it('works out ages', () => {
    expect(d.age('2000-02-29', '2027-02-28')).toEqual({ years: 27, months: 0, days: 0 });
    expect(d.age('1990-06-15', '2027-01-10')).toEqual({ years: 36, months: 6, days: 26 });
  });
  it('matches published Easter dates', () => {
    expect([2024, 2025, 2026, 2027, 2028, 2038].map(d.easter)).toEqual(
      ['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2038-04-25']);
  });
  it('has a Friday Matariki for every supported year', () => {
    for (let y = d.HOLIDAY_YEARS.min; y <= d.HOLIDAY_YEARS.max; y++) {
      expect(d.year(d.MATARIKI[y])).toBe(y);
      expect(d.weekday(d.MATARIKI[y])).toBe(5);
    }
  });
  it('Mondayises 2027 holidays', () => {
    const h = Object.fromEntries(d.publicHolidays(2027).map((x) => [x.name, x.observed]));
    expect(h).toMatchObject({
      "New Year’s Day": '2027-01-01', "Day after New Year’s Day": '2027-01-04', 'Waitangi Day': '2027-02-08',
      'Good Friday': '2027-03-26', 'Easter Monday': '2027-03-29', 'ANZAC Day': '2027-04-26',
      "King’s Birthday": '2027-06-07', Matariki: '2027-06-25', 'Labour Day': '2027-10-25',
      'Christmas Day': '2027-12-27', 'Boxing Day': '2027-12-28',
    });
  });
  it('adds regional days', () => {
    expect(d.publicHolidays(2027, 'wellington').map((x) => x.name)).toContain('Wellington Anniversary Day');
    const days = Object.keys(d.REGIONS).map((r) => [r, d.anniversary(r as d.Region, 2026)]);
    expect(Object.fromEntries(days)).toEqual({
      auckland: '2026-01-26', northland: '2026-01-26', wellington: '2026-01-19', nelson: '2026-02-02',
      taranaki: '2026-03-09', otago: '2026-03-23', southland: '2026-04-07', hawkesbay: '2026-10-23',
      marlborough: '2026-11-02', southcanterbury: '2026-09-28', canterbury: '2026-11-13',
      westcoast: '2026-11-30', chathams: '2026-11-30',
    });
    // Otago moves to Tuesday when it would clash with Easter Monday.
    expect(d.easter(2035)).toBe('2035-03-25');
    expect(d.anniversary('otago', 2035)).toBe('2035-03-27');
  });
  it('knows daylight saving', () => {
    expect([d.dstStart(2026), d.dstEnd(2027)]).toEqual(['2026-09-27', '2027-04-04']);
    expect(['2026-12-28', '2027-02-01', '2027-06-01'].map(d.isDaylightSaving)).toEqual([true, true, false]);
  });
  it('handles clock times', () => {
    expect(d.minutes('13:05')).toBe(785);
    expect([0, 785, -60, 720].map(d.clock)).toEqual(['12:00 am', '1:05 pm', '11:00 pm', '12:00 pm']);
  });
});

describe('finance', () => {
  it('prices loans with and without interest', () => {
    expect(fin.payment(100_000, 0.005, 360)).toBeCloseTo(599.55, 2);
    expect(fin.payment(1200, 0, 12)).toBe(100);
    expect(fin.balanceAfter(1200, 0, 100, 5)).toBe(700);
    expect(fin.balanceAfter(100_000, 0.005, fin.payment(100_000, 0.005, 360), 360)).toBeCloseTo(0, 4);
    expect(fin.futureValue(100, 10, 0, 5)).toBe(150);
    expect(fin.futureValue(1000, 0, 0.1, 2)).toBeCloseTo(1210);
    expect(fin.presentValue(100, 0, 12)).toBe(1200);
    expect(fin.presentValue(599.5505, 0.005, 360)).toBeCloseTo(100_000, 0);
  });
  it('counts periods to repay', () => {
    expect(fin.periodsToRepay(1200, 0, 100)).toBe(12);
    expect(fin.periodsToRepay(1000, 0.01, 10)).toBe(Infinity);
    expect(fin.periodsToRepay(100_000, 0.005, 599.5505)).toBeCloseTo(360, 1);
  });
  it('simulates a loan', () => {
    expect(fin.amortise(1000, 0.01, 510)).toMatchObject({ periods: 2 });
    expect(fin.amortise(1000, 0.01, 510).interest).toBeCloseTo(15, 1);
    expect(fin.amortise(1000, 0.01, 5, 10).periods).toBe(10);
  });
  it('solves rising and falling functions', () => {
    expect(fin.solve((x) => x * x - 2, 0, 2)).toBeCloseTo(Math.SQRT2);
    expect(fin.solve((x) => 2 - x * x, 0, 2)).toBeCloseTo(Math.SQRT2);
  });
});

describe('tax', () => {
  it('taxes through the brackets', () => {
    expect(tax.incomeTax(180_000)).toBeCloseTo(1638 + 6632.5 + 7380 + 33_627);
    expect(tax.incomeTax(0)).toBe(0);
    expect(tax.marginalRate(53_500)).toBe(0.3);
    expect(tax.accLevy(500_000)).toBeCloseTo(2741.22, 2);
    expect(tax.studentLoan(20_000)).toBe(0);
    expect(tax.esctRate(64_200)).toBe(0.175);
  });
  it('works out take-home pay and reverses it', () => {
    expect(tax.takeHome(50_000).net).toBeCloseTo(50_000 - 1638 - 6020 - 875);
    const net = tax.takeHome(90_000, { kiwisaver: 0.04, hasStudentLoan: true }).net;
    expect(tax.grossFromNet(net, { kiwisaver: 0.04, hasStudentLoan: true })).toBeCloseTo(90_000, 2);
    expect(tax.grossFromNet(0)).toBeCloseTo(0);
  });
});

describe('geography and sun', () => {
  const at = (id: string) => town(id);
  it('measures distance and direction', () => {
    expect(distanceKm(at('auckland'), at('wellington'))).toBeGreaterThan(490);
    expect(distanceKm(at('auckland'), at('wellington'))).toBeLessThan(497);
    expect(compass(bearing(at('auckland'), at('wellington')))).toBe('S');
    expect(compass(359)).toBe('N');
  });
  it('gives sun times close to the published ones', () => {
    const s = sunTimes('2026-12-21', at('auckland'));
    expect(Math.abs(s.rise - d.minutes('05:58'))).toBeLessThan(5);
    expect(Math.abs(s.set - d.minutes('20:39'))).toBeLessThan(5);
    const w = sunTimes('2026-06-21', at('wellington'));
    expect(Math.abs(w.rise - d.minutes('07:47'))).toBeLessThan(5);
    expect(Math.abs(w.set - d.minutes('16:58'))).toBeLessThan(5);
    expect(noonElevation('2026-12-21', -36.85)).toBeCloseTo(76.6, 0);
  });
  it('lists towns', () => {
    expect(slugify("Whangārei / Hawke’s")).toBe('whangarei-hawkes');
    expect(Object.keys(TOWN_OPTIONS)).toHaveLength(TOWNS.length);
  });
});

describe('time zones', () => {
  it('uses the daylight saving rules of the time', () => {
    expect(nzOffset('2027-01-15')).toBe(780);
    expect(nzOffset('2027-07-15')).toBe(720);
    expect(nzOffset('1970-01-15')).toBe(720);
    // Daylight saving ended two weeks earlier until 2007.
    expect([nzOffset('2006-03-25'), nzOffset('2008-03-25')]).toEqual([720, 780]);
  });
  it('allows for a clock change in the length of a night', () => {
    expect(nightLength('2027-06-01', 1080, 1800)).toBe(720);
    expect(nightLength('2027-09-25', 1080, 1800)).toBe(660);
    expect(nightLength('2027-04-03', 1080, 1800)).toBe(780);
  });
  it('turns New Zealand clock times into instants', () => {
    expect(new Date(nzToUtc('2027-01-15', 9 * 60)).toISOString()).toBe('2027-01-14T20:00:00.000Z');
    expect(zoneTime('Europe/London', Date.UTC(2027, 6, 1, 12))).toEqual({ date: '2027-07-01', mins: 780 });
  });
});
describe('charts', () => {
  const base: Chart = { type: 'line', title: 'T', labels: ['a', 'b', 'c'], series: [{ name: 'S', values: [1, 2, 3] }] };
  it('formats values', () => {
    expect(chartValue({ ...base, format: 'money' }, 12.5)).toBe('$12.50');
    expect(chartValue({ ...base, format: 'money' }, 1250.4)).toBe('$1,250');
    expect(chartValue({ ...base, format: 'percent' }, 5)).toBe('5%');
    expect(chartValue({ ...base, unit: 'kWh' }, 5)).toBe('5 kWh');
  });
  it('chooses round steps', () => expect([4, 7, 100, 36].map(niceStep)).toEqual([1, 2, 25, 10]));
  it('draws every type, including negatives, zeros and single points', () => {
    expect(chartSvg(base)).toContain('<polyline');
    expect(chartSvg({ ...base, series: [{ name: 'S', values: base.labels.map((_, i) => i) }] })).toContain('class="area"');
    expect(chartSvg({ ...base, series: ['A', 'B'].map((name) => ({ name, values: base.labels.map((_, i) => i) })) })).not.toContain('class="area"');
    expect(chartSvg({ ...base, xLabel: 'Year' }, 300)).toContain('Year');
    expect(chartSvg({ ...base, labels: ['a'], series: [{ name: 'S', values: [5] }] })).toContain('points=');
    expect(chartSvg({ ...base, type: 'bar', series: [{ name: 'S', values: [-1, 0, 3] }] })).toContain('class="bar s1"');
    const stacked = chartSvg({ ...base, type: 'stacked', series: [base.series[0], { name: 'U', values: [1, 1, 1] }] });
    expect(stacked.match(/class="bar s2"/g)).toHaveLength(3);
    for (const values of [[0, 0, 0], [-3, -2, -1]]) {
      expect(chartSvg({ ...base, type: 'bar', series: [{ name: 'S', values }] })).not.toContain('NaN');
    }
    const many = Array.from({ length: 60 }, (_, i) => `Label ${i}`);
    expect(chartSvg({ ...base, labels: many, series: [{ name: 'S', values: many.map((_, i) => i) }] }).match(/Label/g)!.length).toBeLessThan(90);
  });
});

describe('sideways bars', () => {
  const labels = ['Rent, mortgage and rates every fortnight', 'Groceries for the household', 'Power'];
  const bars: Chart = { type: 'bar', title: 'T', labels, format: 'money', series: [{ name: 'S', values: [1200, 500, 230] }] };
  it('keeps every label when upright bars would drop some', () => {
    const out = chartSvg(bars, 320);
    expect(out).toContain('>Rent, mortgage and rate…<');
    expect(out).toContain('>Groceries for the house');
    expect(out).toContain('>$1,200<');
    expect(chartSvg(bars, 2000)).toContain('text-anchor="middle">Power<');
  });
  it('handles stacks, negatives and zeros', () => {
    const two = [bars.series[0], { name: 'U', values: [100, 0, 0] }];
    expect(chartSvg({ ...bars, type: 'stacked', series: two }, 320)).toContain('>$1,300<');
    expect(chartSvg({ ...bars, series: [{ name: 'S', values: [-50, 20, 0] }] }, 320)).toContain('text-anchor="end">-$50<');
    expect(chartSvg({ ...bars, series: [{ name: 'S', values: [0, 0, 0] }] }, 320)).not.toContain('NaN');
  });
});

const fields = {
  n: { type: 'number', label: 'N', default: 2, min: 1, max: 9, integer: true, prefix: '$', suffix: 'x', help: 'Help' },
  plain: { type: 'number', label: 'Plain', default: 1 },
  neg: { type: 'number', label: 'Neg', default: -1, min: -5 },
  s: { type: 'select', label: 'S', options: { a: 'A', b: 'B' }, default: 'a' },
  m: { type: 'multi', label: 'M', options: { x: 'X', y: 'Y' }, default: ['x'] },
  c: { type: 'checkbox', label: 'C', default: true },
  off: { type: 'checkbox', label: 'Off', default: false },
  d: { type: 'date', label: 'D', default: 'today' },
  fixedDate: { type: 'date', label: 'F', default: '2027-01-01' },
  t: { type: 'time', label: 'T', default: '09:00' },
  hiddenOne: { type: 'text', label: 'H', default: 'hi', showIf: { field: 's', in: ['b'] } },
  area: { type: 'textarea', label: 'Area', default: '', optional: true },
} as const satisfies Fields;

describe('running a tool', () => {
  const tool = defineTool({
    slug: 'x', category: 'y', title: 'X', summary: 's', keywords: [], how: [], inputs: fields,
    run(v) {
      if (v.n === 9) throw new ToolError('Too big');
      if (v.n === 8) throw new TypeError('bug');
      return { results: [{ label: 'n', value: `${v.n}${v.hiddenOne}${v.m.length}${v.c}` }] };
    },
  });
  it('parses and runs', () => {
    expect(runTool(tool, { n: ' 3 ', m: 'x,y,zzz' })).toEqual({ ok: true, output: { results: [{ label: 'n', value: '3hi2true' }] } });
  });
  it('ignores bad values in hidden fields but checks shown ones', () => {
    expect(runTool(tool, { hiddenOne: '' }).ok).toBe(true);
    expect(runTool(tool, { s: 'b', hiddenOne: ' ' })).toMatchObject({ ok: false, fields: { hiddenOne: 'Enter some text' } });
  });
  it('shows ToolErrors and rethrows bugs', () => {
    expect(runTool(tool, { n: '9' })).toEqual({ ok: false, fields: {}, message: 'Too big' });
    expect(() => runTool(tool, { n: '8' })).toThrow(TypeError);
  });
  it('rejects bad values', () => {
    const bad = (id: keyof typeof fields, raw: string) => (parseField(fields[id], raw) as { error: string }).error;
    expect(bad('n', '')).toBe('Enter a number');
    expect(bad('n', 'abc')).toBe('Enter a number');
    expect(bad('n', '1.5')).toBe('Enter a whole number');
    expect(bad('n', '0')).toBe('Must be 1 or more');
    expect(bad('n', '10')).toBe('Must be 9 or less');
    expect(bad('s', 'q')).toBe('Choose an option');
    expect(bad('d', '2027-02-30')).toBe('Enter a valid date');
    expect(bad('t', '25:00')).toBe('Enter a valid time');
    // A half-typed year, and names every JavaScript object has.
    expect(bad('d', '0202-01-01')).toBe('Enter a year from 1800 to 2200');
    expect(bad('d', '2201-01-01')).toBe('Enter a year from 1800 to 2200');
    expect(parseField(fields.d, '1800-01-01')).toEqual({ value: '1800-01-01' });
    expect(bad('s', 'toString')).toBe('Choose an option');
    expect(parseField(fields.m, 'x,constructor')).toEqual({ value: ['x'] });
    expect(parseField(fields.t, '23:59')).toEqual({ value: '23:59' });
    expect(parseField(fields.area, '')).toEqual({ value: '' });
    expect(parseField(fields.plain, '$1,000')).toEqual({ value: 1000 });
  });
  it('resolves defaults and visibility', () => {
    expect(defaultRaw(fields.d)).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect([defaultRaw(fields.fixedDate), defaultRaw(fields.m), defaultRaw(fields.c)]).toEqual(['2027-01-01', 'x', 'true']);
    expect(isShown(fields.hiddenOne, { s: 'a' })).toBe(false);
  });
});

describe('rendering', () => {
  it('renders each control', () => {
    const html = renderFields(fields, { s: 'b' });
    expect(html).toContain('<option value="b" selected>');
    expect(html).toContain('<fieldset');
    expect(html).toContain('<textarea');
    expect(html).toContain('type="date"');
    expect(html).toMatch(/type="checkbox" checked/);
    expect(html).toContain('id="h-n"');
    expect(renderFields({ p: { type: 'text', label: 'P', default: '', masked: true } })).toContain('type="password"');
    expect(renderFields({ m: fields.m })).toContain('value="x" checked');
    // Phone number pads often have no minus key.
    expect(renderFields({ t: { type: 'number', label: 'T', default: 0, min: -10 } })).toContain('inputmode="text"');
    expect(renderFields({ t: { type: 'number', label: 'T', default: 0, min: 0 } })).toContain('inputmode="decimal"');
  });
  it('renders results, charts, tables and notes, escaped', () => {
    const chart: Chart = { type: 'bar', title: 'C', labels: ['a'], series: [{ name: 'P', values: [1] }, { name: 'Q', values: [2] }] };
    const html = renderOutput({
      results: [{ label: 'A', value: '<1>' }, { label: 'B', value: '2' }],
      charts: [chart, { ...chart, xLabel: 'X', series: [chart.series[0]] }],
      tables: [{ caption: 'T', head: ['h'], rows: [['r']] }], notes: ['Note'],
    });
    expect(html).toContain('&#60;1&#62;');
    expect(html.match(/class="legend"/g)).toHaveLength(1);
    expect(html).toContain('<li>Note</li>');
    expect(renderOutput({ results: [{ label: 'A', value: '1' }], notes: [] })).toBe('<dl class="headline"><div data-result="A"><dt>A</dt><dd>1</dd></div></dl>');
  });
});
