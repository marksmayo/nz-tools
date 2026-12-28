import { AREA, AREA_OPTIONS } from '../../lib/farm-garden';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rainfall-volume',
  category: 'farm-garden',
  title: 'Rainfall to litres calculator',
  summary: 'Turn millimetres of rain into litres over a paddock, garden or roof, and see how much soaks in rather than running off.',
  keywords: ['mm of rain to litres', 'rainfall calculator nz', '1mm rain per square metre', 'litres per hectare rain'],
  inputs: {
    rain: { type: 'number', label: 'Rainfall', default: 10, min: 0, max: 5000, suffix: 'mm' },
    area: { type: 'number', label: 'Area', default: 1, min: 0.001, max: 100_000_000 },
    unit: { type: 'select', label: 'Area measured in', options: AREA_OPTIONS, default: 'ha' },
    runoff: { type: 'number', label: 'Share that runs off', default: 20, min: 0, max: 100, suffix: '%', help: 'An estimate. Low on flat pasture, high on steep, sealed or soaked ground.' },
  },
  how: [
    'One millimetre of rain on one square metre is exactly one litre, so one millimetre on one hectare is 10,000 litres.',
    'Runoff depends on slope, soil, how wet the ground already is and how hard it rains. Treat the split as a guide.',
  ],
  run({ rain, area, unit, runoff }) {
    const litres = rain * area * AREA[unit].m2;
    return {
      results: [
        { label: 'Water fallen', value: `${num(litres, 0)} L` },
        { label: 'Cubic metres', value: `${num(litres / 1000, 1)} m³` },
        { label: 'Soaks in', value: `${num(litres * (1 - runoff / 100), 0)} L` },
        { label: 'Runs off', value: `${num(litres * runoff / 100, 0)} L` },
        { label: 'Same as 25,000 L tanks', value: num(litres / 25_000, 1) },
      ],
    };
  },
});
