import { SUN, SUN_OPTIONS } from '../../lib/energy';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'solar-size',
  category: 'energy',
  title: 'Solar system size calculator',
  summary: 'Find the solar system size, number of panels and roof area needed to generate a chosen share of your yearly power use.',
  keywords: ['what size solar system do I need nz', 'how many solar panels', 'solar sun hours by region'],
  inputs: {
    use: { type: 'number', label: 'Power used a year', default: 7000, min: 100, max: 200_000, suffix: 'kWh' },
    share: { type: 'number', label: 'Share to generate', default: 100, min: 5, max: 200, suffix: '%' },
    region: { type: 'select', label: 'Region', options: SUN_OPTIONS, default: 'auckland' },
    panel: { type: 'number', label: 'Panel rating', default: 440, min: 100, max: 1000, integer: true, suffix: 'W' },
    area: { type: 'number', label: 'Roof area per panel', default: 2.1, min: 0.5, max: 5, suffix: 'm²', help: 'Allow for gaps and setbacks from the roof edge as well.' },
    spill: { type: 'number', label: 'Roof efficiency', default: 100, min: 30, max: 100, suffix: '%', help: '100 faces north without shade. East or west roofs make roughly 80 to 85.' },
  },
  how: [
    'The yearly kWh you want is divided by the output of 1 kW of panels in your region, adjusted for your roof. That is rounded up to whole panels.',
    'Regional yields run from about 1,180 kWh a kW in Southland to 1,470 in Nelson and Marlborough. They are planning estimates.',
  ],
  sources: ['eeca'],
  run({ use, share, region, panel, area, spill }) {
    const target = use * (share / 100);
    const size = (r: keyof typeof SUN) => target / (SUN[r] * (spill / 100));
    const panels = (r: keyof typeof SUN) => Math.ceil(Number(((size(r) * 1000) / panel).toFixed(6)));
    const count = panels(region);
    const kw = (count * panel) / 1000;
    return {
      results: [
        { label: 'System size', value: `${num(kw)} kW` },
        { label: 'Panels', value: num(count) },
        { label: 'Roof area', value: `${num(count * area, 1)} m²` },
        { label: 'Expected generation', value: `${num(kw * SUN[region] * (spill / 100), 0)} kWh a year` },
      ],
      tables: [{
        caption: 'The same target in each region', head: ['Region', 'kW needed', 'Panels'],
        rows: (Object.keys(SUN) as (keyof typeof SUN)[]).map((r) => [SUN_OPTIONS[r], num(size(r)), num(panels(r))]),
      }],
      notes: ['Generating 100% of your yearly use does not mean a zero bill: summer days make far more than winter evenings need. Power prices and buyback rates decide the savings.'],
    };
  },
});
