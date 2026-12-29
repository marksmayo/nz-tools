import { RATES } from '../../data/rates';
import { money, num } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

const area = (label: string, value: number, min = 0) =>
  ({ type: 'number', label, default: value, min, max: 5_000, suffix: 'm²' }) as const;

export default defineTool({
  slug: 'insurance-sum-insured',
  category: 'property',
  title: 'House sum insured estimator',
  summary: 'Estimate what it would cost to rebuild your house, so your insurance sum insured is not left far too low.',
  keywords: ['sum insured calculator nz', 'house rebuild cost', 'house insurance rebuild cost per m2', 'how much to insure my house for'],
  inputs: {
    floor: area('House floor area', 150, 1),
    rate: dollars('Rebuild cost', 3_800, { max: 20_000, suffix: 'per m²', help: 'An estimate to replace. Costs vary widely by region, slope and finish. Ask a builder or quantity surveyor.' }),
    garage: area('Garage and sheds', 36),
    garageRate: dollars('Garage rebuild cost', 1_800, { max: 20_000, suffix: 'per m²', help: 'An estimate to replace.' }),
    outside: dollars('Driveway, fences, decks and pool', 40_000),
    walls: dollars('Retaining walls', 0, { help: 'These are often undervalued and may have their own limit in your policy.' }),
    demolition: percent('Demolition and site clearing', 5, { help: 'Share of the building cost.' }),
    fees: percent('Architect, engineer and consent fees', 10, { help: 'Share of the building cost.' }),
    gst: { type: 'checkbox', label: 'My figures do not include GST', default: false },
    inflation: percent('Allowance for rising costs', 5, { help: 'A rebuild may start a year or more after the policy date.' }),
  },
  how: [
    'Sum insured covers rebuilding, not buying, so the land and the market value do not matter. We price the house and garage by floor area, add outside work, then demolition and professional fees as a share of building cost, and finally an allowance for rising costs.',
    'Compare the result with the default figure on your policy, which may be only a rough guess. For an unusual, large, historic or steep-site home, get a valuation from a quantity surveyor or registered valuer. This is a guide, not advice from an insurer.',
  ],
  run({ floor, rate, garage, garageRate, outside, walls, demolition, fees, gst, inflation }) {
    const building = floor * rate + garage * garageRate + outside + walls;
    const extras = (building * (demolition + fees)) / 100;
    const tax = gst ? (building + extras) * RATES.gst : 0;
    const rises = ((building + extras + tax) * inflation) / 100;
    const total = building + extras + tax + rises;
    const rows: [string, number][] = [
      [`House, ${num(floor)} m²`, floor * rate], ['Garage and sheds', garage * garageRate], ['Outside work and walls', outside + walls],
      ['Demolition and fees', extras], ['GST', tax], ['Rising costs', rises],
    ];
    return {
      results: [
        { label: 'Suggested sum insured', value: money(Math.ceil(total / 1_000 - 1e-9) * 1_000, 0) },
        { label: 'Building and outside work', value: money(building, 0) },
        { label: 'Demolition, fees, GST and rising costs', value: money(total - building, 0) },
        { label: 'Total per m² of house', value: money(total / floor, 0) },
      ],
      tables: [{ caption: 'How it adds up', head: ['Part', 'Cost'], rows: rows.map(([name, v]) => [name, money(v, 0)]) }],
      notes: ['The suggestion is rounded up to the next $1,000.'],
    };
  },
});
