import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'tyre-size',
  category: 'driving',
  title: 'Tyre size comparison and speedo error',
  summary: 'Compare two tyre sizes by diameter, width and sidewall, and see how a change affects your speedometer and odometer.',
  keywords: ['tyre size calculator nz', 'tyre size comparison', 'speedo error different tyres'],
  inputs: {
    width: { type: 'number', label: 'Current width', default: 205, min: 100, max: 455, suffix: 'mm', help: 'For 205/55R16 the width is 205.' },
    aspect: { type: 'number', label: 'Current profile', default: 55, min: 20, max: 100, suffix: '%' },
    rim: { type: 'number', label: 'Current rim', default: 16, min: 10, max: 26, suffix: 'inches' },
    width2: { type: 'number', label: 'New width', default: 225, min: 100, max: 455, suffix: 'mm' },
    aspect2: { type: 'number', label: 'New profile', default: 45, min: 20, max: 100, suffix: '%' },
    rim2: { type: 'number', label: 'New rim', default: 17, min: 10, max: 26, suffix: 'inches' },
  },
  how: ['Overall diameter is the rim in millimetres (inches times 25.4) plus two sidewalls. A sidewall is the width times the profile percentage.', 'A bigger tyre turns fewer times per kilometre, so the speedometer reads low. The calculation assumes your speedometer was exact on the old size.'],
  run({ width, aspect, rim, width2, aspect2, rim2 }) {
    const wall = (w: number, a: number) => (w * a) / 100;
    const size = (w: number, a: number, r: number) => r * 25.4 + 2 * wall(w, a);
    const a = size(width, aspect, rim);
    const b = size(width2, aspect2, rim2);
    const revs = (d: number) => num(1_000_000 / (Math.PI * d), 0);
    const mm = (n: number) => `${num(n, 1)} mm`;
    return {
      results: [
        { label: 'Change in diameter', value: `${num((b / a - 1) * 100)}%` },
        { label: 'True speed when it reads 100', value: `${num((100 * b) / a, 1)} km/h` },
        { label: 'Current diameter', value: mm(a) },
        { label: 'New diameter', value: mm(b) },
        { label: 'Change in ride height', value: mm((b - a) / 2) },
      ],
      tables: [{ caption: 'Side by side', head: ['Measure', 'Current', 'New'], rows: [['Width', mm(width), mm(width2)], ['Sidewall', mm(wall(width, aspect)), mm(wall(width2, aspect2))], ['Turns per km', revs(a), revs(b)]] }],
      notes: ['Check load and speed ratings, clearance and rim width with a tyre shop. Large changes may need low volume vehicle certification and can fail a WoF. Tell your insurer.'],
    };
  },
});
