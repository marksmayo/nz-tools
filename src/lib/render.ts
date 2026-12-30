import { chartSvg, chartValue } from './chart';
import { escapeHtml as e } from './format';
import type { Chart, Output, Table } from './types';

export const table = (t: Table) =>
  `<div class="scroll" tabindex="0" role="region" aria-label="${e(t.caption)}"><table><caption>${e(t.caption)}</caption><thead><tr>${t.head.map((h) => `<th scope="col">${e(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const chart = (c: Chart, width: number) => {
  const legend = c.series.length > 1
    ? `<ul class="legend">${c.series.map((s, i) => `<li><span class="key s${i + 1}"></span>${e(s.name)}</li>`).join('')}</ul>` : '';
  const data = table({
    caption: c.title,
    head: [c.xLabel ?? '', ...c.series.map((s) => s.name)],
    rows: c.labels.map((l, i) => [l, ...c.series.map((s) => chartValue(c, s.values[i]))]),
  });
  return `<figure class="chart"><figcaption>${e(c.title)}</figcaption>${legend}<div class="plot">${chartSvg(c, width)}<div class="tip" hidden></div></div><details><summary>Show chart data</summary>${data}</details></figure>`;
};
/** Turn a tool's output into HTML. All text is escaped. */
export function renderOutput(o: Output, width = 640): string {
  const [main, ...rest] = o.results;
  const row = (r: { label: string; value: string }, cls = '') =>
    `<div data-result="${e(r.label)}"><dt>${e(r.label)}</dt><dd${cls}>${e(r.value)}</dd></div>`;
  // A paragraph of text is an answer too, but not one to set in huge bold type.
  const long = main.value.length > 60 || main.value.includes('\n') ? ' class="long"' : '';
  return [
    `<dl class="headline">${row(main, long)}</dl>`,
    rest.length ? `<dl class="results">${rest.map((r) => row(r)).join('')}</dl>` : '',
    ...(o.charts ?? []).map((c) => chart(c, width)),
    ...(o.tables ?? []).map(table),
    o.notes?.length ? `<ul class="notes">${o.notes.map((n) => `<li>${e(n)}</li>`).join('')}</ul>` : '',
  ].join('');
}
