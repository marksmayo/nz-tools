import { RATES } from '../../data/rates';
import { money } from '../../lib/format';
import { dollars } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

const cents = (label: string, value: number, help?: string) =>
  ({ type: 'number', label, default: value, min: 0, max: 100, suffix: 'cents per $100', help }) as const;

export default defineTool({
  slug: 'natural-hazards-levy',
  category: 'property',
  title: 'Natural hazards (EQC) and fire levies',
  summary: 'Work out the government levies inside your home insurance premium: natural hazards cover and Fire and Emergency.',
  keywords: ['eqc levy calculator', 'natural hazards levy nz', 'fire service levy home insurance', 'fenz levy 2026'],
  inputs: {
    house: dollars('House sum insured', 750_000),
    contents: dollars('Contents sum insured', 80_000),
    dwellings: { type: 'number', label: 'Homes in the building', default: 1, min: 1, max: 100, integer: true, help: 'Caps apply to each home, for example 2 for a house and a granny flat.' },
    premium: dollars('Insurer’s premium before levies and GST', 2_200),
    hazard: cents('Natural hazards levy', 16, 'On the first $300,000 per home. Unchanged since October 2022.'),
    hazardCap: dollars('Natural hazards cap per home', 300_000),
    fire: cents('Fire and Emergency levy', 10.74, 'For policies that start or renew from 1 July 2026. It was 11.95 cents before that.'),
    fireCap: dollars('Fire levy cap per home', 100_000),
    contentsCap: dollars('Fire levy cap for contents', 20_000),
  },
  how: [
    'The natural hazards levy, once called the EQC levy, is 16 cents per $100 of house cover up to $300,000 per home: at most $480 plus GST. It pays for the first layer of cover for earthquakes, landslips and similar events. Contents have no natural hazards levy.',
    'The Fire and Emergency levy is 10.74 cents per $100 from 1 July 2026, capped at $100,000 per house ($107.40) and $20,000 of contents ($21.48), plus GST.',
    'We add 15% GST to the levies and to the premium. Land cover, mixed-use buildings and farm policies can differ, so check your policy schedule.',
  ],
  sources: ['nhc', 'fire-levy', 'insurance-levies'],
  run({ house, contents, dwellings, premium, hazard, hazardCap, fire, fireCap, contentsCap }) {
    const levy = (cover: number, cap: number, rate: number) => (Math.min(cover, cap * dwellings) * rate) / 10_000;
    const rows: [string, number][] = [
      ['Natural hazards levy', levy(house, hazardCap, hazard)],
      ['Fire levy on the house', levy(house, fireCap, fire)],
      ['Fire levy on contents', levy(contents, contentsCap, fire)],
    ];
    const levies = rows.reduce((t, [, v]) => t + v, 0);
    const gst = 1 + RATES.gst;
    return {
      results: [
        { label: 'Total levies with GST', value: money(levies * gst) },
        ...rows.map(([label, v]) => ({ label: `${label}, before GST`, value: money(v) })),
        { label: 'Total to pay with premium and GST', value: money((levies + premium) * gst) },
        { label: 'Levies each month', value: money((levies * gst) / 12) },
      ],
    };
  },
});
