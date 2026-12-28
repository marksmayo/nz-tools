import { fixed, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Nominal width and thickness, then gauged (dressed) size, in mm. */
const SIZES = {
  t50x50: [50, 50, 45, 45], t75x50: [75, 50, 70, 45], t100x50: [100, 50, 90, 45], t150x50: [150, 50, 140, 45],
  t200x50: [200, 50, 190, 45], t250x50: [250, 50, 240, 45], t300x50: [300, 50, 290, 45],
  t100x100: [100, 100, 90, 90], t100x40: [100, 40, 90, 32], t150x40: [150, 40, 140, 32],
} as const;

export default defineTool({
  slug: 'timber-sizes',
  category: 'home-diy',
  title: 'Timber sizes and screw pilot holes',
  summary: 'Convert nominal timber such as 100x50 or 4 by 2 to its real NZ dressed size, and find the pilot hole for your screw gauge.',
  keywords: ['4x2 actual size nz', 'timber sizes nz nominal actual', '90x45 timber nominal size', 'pilot hole size chart mm', 'screw gauge to mm'],
  inputs: {
    size: { type: 'select', label: 'Nominal size', options: { t50x50: '50 x 50 (2 by 2)', t75x50: '75 x 50 (3 by 2)', t100x50: '100 x 50 (4 by 2)', t150x50: '150 x 50 (6 by 2)', t200x50: '200 x 50 (8 by 2)', t250x50: '250 x 50 (10 by 2)', t300x50: '300 x 50 (12 by 2)', t100x100: '100 x 100 (4 by 4)', t100x40: '100 x 40 decking', t150x40: '150 x 40 decking' }, default: 't100x50' },
    length: { type: 'number', label: 'Length', default: 2.4, min: 0.1, max: 20, suffix: 'm' },
    gauge: { type: 'select', label: 'Screw gauge', options: { g6: '6 gauge', g8: '8 gauge', g10: '10 gauge', g12: '12 gauge', g14: '14 gauge' }, default: 'g10' },
    wood: { type: 'select', label: 'Timber', options: { soft: 'Radiata pine or other softwood', hard: 'Hardwood' }, default: 'soft' },
  },
  how: [
    'Timber is sold by its rough-sawn size, but planing and drying make it smaller. The real sizes shown are the common New Zealand gauged sizes, such as 90 x 45 for a 100 x 50.',
    'Screw diameter in millimetres is 1.524 + 0.3302 x gauge. The pilot hole is about 70% of that in softwood and 85% in hardwood, which is a rule of thumb.',
  ],
  run({ size, length, gauge, wood }) {
    const [nw, nt, w, t] = SIZES[size];
    const screw = 1.524 + 0.3302 * Number(gauge.slice(1));
    return {
      results: [
        { label: 'Actual size', value: `${w} x ${t} mm` },
        { label: 'Smaller than the name by', value: `${nw - w} x ${nt - t} mm` },
        { label: 'Volume of this length', value: `${fixed((w * t * length) / 1e6, 4)} m³` },
        { label: 'Screw diameter', value: `${fixed(screw, 1)} mm` },
        { label: 'Pilot hole', value: `${fixed(screw * (wood === 'soft' ? 0.7 : 0.85), 1)} mm` },
        { label: 'Clearance hole in the top piece', value: `${fixed(screw + 0.5, 1)} mm` },
      ],
      tables: [{ caption: 'Common timber sizes', head: ['Nominal (mm)', 'Inches', 'Actual (mm)'], rows: Object.values(SIZES).map(([a, b, c, d]) => [`${a} x ${b}`, `${num(a / 25)} x ${num(b / 25, 1)}`, `${c} x ${d}`]) }],
      notes: ['Rough-sawn timber is close to its nominal size, and suppliers vary by a few millimetres. Measure before you cut joints.', 'Structural sizes, grades and treatment come from NZS 3604 and your plans. Follow the screw maker’s own pilot sizes where given.'],
    };
  },
});
