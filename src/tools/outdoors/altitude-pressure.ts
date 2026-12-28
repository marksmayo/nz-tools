import { fixed, num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const ratio = (h: number) => (1 - 2.25577e-5 * h) ** 5.25588;
/** Boiling point of water from the Antoine equation, pressure in hPa. */
const boiling = (p: number) => 1730.63 / (8.07131 - Math.log10(p * 0.750062)) - 233.426;

export default defineTool({
  slug: 'altitude-pressure',
  category: 'outdoors',
  title: 'Air pressure and boiling point at altitude',
  summary: 'Find the air pressure, oxygen level and boiling point of water at any height, from the beach to the top of Aoraki/Mt Cook.',
  keywords: ['air pressure at altitude', 'boiling point at altitude', 'hpa altitude calculator', 'oxygen at altitude nz'],
  inputs: {
    height: { type: 'number', label: 'Height above sea level', default: 1500, min: 0, max: 9000, suffix: 'm', help: 'Ruapehu is 2,797 m and Aoraki/Mt Cook is 3,724 m.' },
    sea: { type: 'number', label: 'Sea level pressure today', default: 1013.25, min: 940, max: 1060, suffix: 'hPa', help: '1013.25 is the standard average. Weather maps show the current value.' },
  },
  how: [
    'Pressure follows the International Standard Atmosphere for the lowest 11 km, scaled to the sea level pressure you enter.',
    'The boiling point is found from that pressure with the Antoine equation. Available oxygen falls in step with pressure, because air is about 21% oxygen at every height.',
  ],
  run({ height, sea }) {
    const p = sea * ratio(height);
    const steps = Array.from({ length: 9 }, (_, i) => i * 500);
    return {
      results: [
        { label: 'Air pressure', value: `${num(p, 0)} hPa` },
        { label: 'Water boils at', value: `${fixed(boiling(p), 1)} °C` },
        { label: 'Oxygen compared with sea level', value: pct(ratio(height) * 100, 0) },
      ],
      charts: [{ type: 'line', title: 'Air pressure by height', labels: steps.map((h) => num(h)), xLabel: 'Metres above sea level', series: [{ name: 'Pressure', values: steps.map((h) => Math.round(sea * ratio(h))) }], unit: 'hPa' }],
      notes: ['Food takes longer to cook as the boiling point drops, so allow extra gas.', 'Altitude sickness is possible from about 2,500 m. Headache with nausea, confusion or breathlessness at rest means go down and get help.'],
    };
  },
});
