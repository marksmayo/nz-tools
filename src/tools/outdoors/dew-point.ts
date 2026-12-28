import { fixed, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const [A, B] = [17.62, 243.12];
/** Saturation vapour pressure relative to 0 °C (Magnus). */
const sat = (t: number) => Math.exp((A * t) / (B + t));
const dew = (t: number, rh: number) => {
  const g = Math.log(rh / 100) + (A * t) / (B + t);
  return (B * g) / (A - g);
};

export default defineTool({
  slug: 'dew-point',
  category: 'outdoors',
  title: 'Dew point and condensation calculator',
  summary: 'Work out the dew point and whether a cold tent wall, window or room corner will get condensation or risk mould.',
  keywords: ['dew point calculator', 'condensation on windows nz', 'mould risk humidity', 'tent condensation'],
  inputs: {
    temp: { type: 'number', label: 'Air temperature', default: 18, min: -20, max: 50, suffix: '°C' },
    humidity: { type: 'number', label: 'Relative humidity', default: 65, min: 1, max: 100, suffix: '%', help: 'A cheap hygrometer will tell you.' },
    surface: { type: 'number', label: 'Coldest surface', default: 10, min: -20, max: 50, suffix: '°C', help: 'The window, wall corner or tent fly you are worried about.' },
  },
  how: [
    'Dew point uses the Magnus formula with the constants 17.62 and 243.12 °C. It is the temperature at which this air can hold no more water.',
    'Water forms on anything at or below the dew point. Mould can grow without visible water once the air right at the surface stays above about 80% humidity.',
  ],
  run({ temp, humidity, surface }) {
    const d = dew(temp, humidity);
    const atSurface = Math.min(100, (humidity * sat(temp)) / sat(surface));
    return {
      results: [
        { label: 'Dew point', value: `${fixed(d, 1)} °C` },
        { label: 'On that surface', value: surface <= d ? 'Condensation will form' : atSurface >= 80 ? 'No water, but mould risk' : 'Should stay dry' },
        { label: 'Humidity at the surface', value: pct(atSurface, 0) },
        { label: 'Keep surfaces above to limit mould', value: `${fixed(dew(temp, humidity / 0.8 > 100 ? 100 : humidity / 0.8), 1)} °C` },
      ],
      notes: ['Mould also depends on how long a surface stays damp and what it is made of.', 'To cut condensation, remove moisture (open windows, extractor fans, no unflued gas heaters) as well as heating.'],
    };
  },
});
