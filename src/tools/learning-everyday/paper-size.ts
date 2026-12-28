import { num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** ISO 216, width x height in mm. */
const MM = [[841, 1189], [594, 841], [420, 594], [297, 420], [210, 297], [148, 210], [105, 148], [74, 105], [52, 74]];
const SIZES = { a0: 'A0', a1: 'A1', a2: 'A2', a3: 'A3', a4: 'A4', a5: 'A5', a6: 'A6', a7: 'A7', a8: 'A8' } as const;
const at = (k: keyof typeof SIZES) => Number(k[1]);

export default defineTool({
  slug: 'paper-size',
  category: 'learning-everyday',
  title: 'Paper size guide',
  summary: 'A0 to A8 paper sizes in mm and pixels, the photocopier percentage to go from one size to another, and what a stack weighs.',
  keywords: ['a4 paper size mm', 'a3 to a4 percentage', 'paper sizes nz', 'a5 size in pixels'],
  inputs: {
    size: { type: 'select', label: 'Paper size', options: SIZES, default: 'a4' },
    to: { type: 'select', label: 'Copy or print it onto', options: SIZES, default: 'a3' },
    gsm: { type: 'number', label: 'Paper weight', default: 80, min: 30, max: 500, suffix: 'gsm', help: 'Office paper is 80 gsm.' },
    sheets: { type: 'number', label: 'Number of sheets', default: 500, min: 1, max: 1_000_000, integer: true },
    dpi: { type: 'number', label: 'Print resolution', default: 300, min: 50, max: 2_400, integer: true, suffix: 'dpi' },
  },
  how: [
    'A0 has an area of one square metre and every size down is half the one before, cut across the long side. Each step changes the length and width by about 141% up or 71% down.',
    'Sheet weight is the gsm divided by 2 for every step below A0, so an 80 gsm A4 sheet is 5 g. Pixels are the size in inches times the dpi. Dimensions are from the ISO 216 standard New Zealand uses.',
  ],
  run({ size, to, gsm, sheets, dpi }) {
    const n = at(size);
    const [w, h] = MM[n];
    const step = at(to) - n;
    const sheet = gsm / 2 ** n;
    const px = (mm: number) => num(Math.round((mm / 25.4) * dpi));
    const kg = (sheet * sheets) / 1000;
    return {
      results: [
        { label: 'Size', value: `${w} x ${h} mm` },
        { label: 'Copier setting', value: pct(100 * 2 ** (-step / 2), 0) },
        { label: 'Pixels', value: `${px(w)} x ${px(h)}` },
        { label: 'One sheet weighs', value: `${num(sheet)} g` },
        { label: 'The stack weighs', value: `${num(kg)} kg` },
        { label: step >= 0 ? `${SIZES[to]} pages that fit on it` : `Sheets to cover one ${SIZES[to]}`, value: num(2 ** Math.abs(step)) },
      ],
      tables: [{ caption: 'A series sizes', head: ['Size', 'mm', 'Inches'], rows: MM.map(([a, b], i) => [`A${i}`, `${a} x ${b}`, `${num(a / 25.4, 1)} x ${num(b / 25.4, 1)}`]) }],
    };
  },
});
