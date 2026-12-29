import { escapeHtml, money, num, pct } from './format';
import type { Chart } from './types';

export const chartValue = (c: Chart, n: number) => {
  const text = c.format === 'money' ? money(n, Math.abs(n) < 100 && !Number.isInteger(n) ? 2 : 0)
    : c.format === 'percent' ? pct(n) : num(n);
  return c.unit ? `${text} ${c.unit}` : text;
};
/** Round step (1, 2, 2.5 or 5 x 10^n) giving about four gridlines. */
export function niceStep(range: number): number {
  const raw = range / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return (([1, 2, 2.5, 5].find((m) => raw <= m * mag * 1.0001) ?? 10) * mag);
}
const r1 = (n: number) => Math.round(n * 10) / 10;
const CHAR = 6.8;
const svg = (c: Chart, width: number, height: number, parts: string[]) =>
  `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(c.title)}">${parts.join('')}</svg>`;
const tipText = (c: Chart, i: number) =>
  escapeHtml([c.labels[i], ...c.series.map((s) => `${s.name}: ${chartValue(c, s.values[i])}`)].join('\n'));

/** Bars on their side, so long category names stay readable. */
function sideways(c: Chart, width: number): string {
  const stacked = c.type === 'stacked';
  const sums = c.labels.map((_, i) => c.series.reduce((t, s) => t + s.values[i], 0));
  const ends = stacked ? sums : c.series.flatMap((s) => s.values);
  const [lo, hi] = [Math.min(0, ...ends), Math.max(0, ...ends)];
  const names = c.labels.map((l) => (l.length > 24 ? `${l.slice(0, 23)}…` : l));
  const left = Math.min(width * 0.42, Math.max(...names.map((l) => l.length)) * CHAR + 10);
  const room = Math.max(...ends.map((v) => chartValue(c, v).length)) * CHAR + 10;
  const x0 = left + (lo < 0 ? room : 0);
  const x = (v: number) => x0 + ((v - lo) / (hi - lo || 1)) * (width - room - x0);
  const lanes = stacked ? 1 : c.series.length;
  const row = lanes * 20 + 10;
  const parts: string[] = [];
  const bar = (k: number, y: number, from: number, to: number) => {
    const [a, b] = [x(Math.min(from, to)), x(Math.max(from, to))];
    parts.push(`<rect class="bar s${k + 1}" x="${r1(a)}" y="${y}" width="${r1(b - a)}" height="18" rx="3"/>`);
  };
  const value = (y: number, v: number) => parts.push(
    `<text class="tick" x="${r1(x(v) + (v < 0 ? -5 : 5))}" y="${y + 13}" text-anchor="${v < 0 ? 'end' : 'start'}">${escapeHtml(chartValue(c, v))}</text>`);
  c.labels.forEach((_, i) => {
    const top = i * row + 5;
    parts.push(`<text class="tick" x="0" y="${top + lanes * 10 + 3}">${escapeHtml(names[i])}</text>`);
    let base = 0;
    c.series.forEach((s, k) => {
      const y = top + (stacked ? 0 : k * 20);
      bar(k, y, base, base + s.values[i]);
      if (stacked) base += s.values[i];
      else value(y, s.values[i]);
    });
    if (stacked) value(top, sums[i]);
    parts.push(`<rect class="hit" x="0" y="${i * row}" width="${width}" height="${row}" data-x="${r1(x(Math.max(0, sums[i])))}" data-tip="${tipText(c, i)}"/>`);
  });
  const height = c.labels.length * row;
  parts.push(`<line class="base" x1="${r1(x(0))}" x2="${r1(x(0))}" y1="0" y2="${height}"/>`);
  return svg(c, width, height, parts);
}

/** Draw a chart as SVG sized to `width` pixels. Colours come from CSS classes s1-s4. */
export function chartSvg(c: Chart, width = 640): string {
  const height = 280;
  const stacked = c.type === 'stacked';
  const totals = c.labels.map((_, i) => c.series.reduce((t, s) => t + s.values[i], 0));
  const all = stacked ? totals : c.series.flatMap((s) => s.values);
  const top = Math.max(0, ...all);
  const bottom = Math.min(0, ...all);
  const step = niceStep(top - bottom || 1);
  const yMax = Math.ceil(top / step - 1e-9) * step || (bottom === 0 ? step : 0);
  const yMin = Math.floor(bottom / step + 1e-9) * step;
  const ticks: number[] = [];
  for (let t = yMin; t <= yMax + step / 2; t += step) ticks.push(Number(t.toPrecision(12)));
  const tickText = ticks.map((t) => chartValue(c, t));
  const left = Math.max(...tickText.map((t) => t.length)) * CHAR + 12;
  const plotW = width - left - 14;
  const [y0, y1] = [height - (c.xLabel ? 46 : 28), 12];
  const y = (v: number) => r1(y0 - ((v - yMin) / (yMax - yMin)) * (y0 - y1));
  const n = c.labels.length;
  const band = plotW / n;
  const line = c.type === 'line';
  const widest = Math.max(...c.labels.map((l) => l.length)) * CHAR + 10;
  if (!line && n <= 16 && widest > band) return sideways(c, width);
  const x = (i: number) => r1(line ? left + (n === 1 ? plotW / 2 : (i * plotW) / (n - 1)) : left + band * (i + 0.5));
  const out: string[] = [];
  ticks.forEach((t, i) => {
    out.push(`<line class="${t === 0 ? 'base' : 'grid'}" x1="${r1(left)}" x2="${width - 14}" y1="${y(t)}" y2="${y(t)}"/>`,
      `<text class="tick" x="${r1(left - 6)}" y="${y(t) + 4}" text-anchor="end">${escapeHtml(tickText[i])}</text>`);
  });
  const every = Math.max(1, Math.ceil(widest / (line ? plotW / Math.max(1, n - 1) : band)));
  c.labels.forEach((l, i) => {
    if (i % every === 0) {
      const anchor = line && n > 1 && i === n - 1 ? 'end' : 'middle';
      out.push(`<text class="tick" x="${x(i)}" y="${y0 + 18}" text-anchor="${anchor}">${escapeHtml(l)}</text>`);
    }
  });
  if (c.xLabel) out.push(`<text class="tick" x="${r1(left + plotW / 2)}" y="${height - 6}" text-anchor="middle">${escapeHtml(c.xLabel)}</text>`);
  const bar = (cls: string, cx: number, w: number, from: number, to: number) => {
    const [a, b] = [y(Math.max(from, to)), y(Math.min(from, to))];
    return `<rect class="bar ${cls}" x="${r1(cx - w / 2)}" y="${a}" width="${r1(w)}" height="${r1(Math.max(0, b - a))}" rx="${Math.min(3, r1(w / 4))}"/>`;
  };
  if (line) {
    if (c.series.length === 1) {
      const points = c.series[0].values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
      out.push(`<polygon class="area" points="${x(0)},${y(0)} ${points} ${x(n - 1)},${y(0)}"/>`);
    }
    c.series.forEach((s, k) => {
      out.push(`<polyline class="line s${k + 1}" points="${s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>`);
    });
  } else if (stacked) {
    const w = Math.min(44, band * 0.7);
    c.labels.forEach((_, i) => {
      let base = 0;
      c.series.forEach((s, k) => {
        out.push(bar(`s${k + 1}`, x(i), w, base, base + s.values[i]));
        base += s.values[i];
      });
    });
  } else {
    const w = Math.min(44, (band * 0.75) / c.series.length);
    c.labels.forEach((_, i) => c.series.forEach((s, k) => {
      out.push(bar(`s${k + 1}`, x(i) + (k - (c.series.length - 1) / 2) * w, Math.max(1, w - 2), 0, s.values[i]));
    }));
  }
  const hit = line ? plotW / Math.max(1, n - 1) : band;
  c.labels.forEach((_, i) => {
    out.push(`<rect class="hit" x="${r1(x(i) - hit / 2)}" y="${y1}" width="${r1(hit)}" height="${y0 - y1}" data-x="${x(i)}" data-tip="${tipText(c, i)}"/>`);
  });
  return svg(c, width, height, out);
}
