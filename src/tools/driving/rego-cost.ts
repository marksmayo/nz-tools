import { money, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const FEES = { petrol: [51.85, 95.06, 181.45], other: [68.69, 128.74, 248.83] } as const;

export default defineTool({
  slug: 'rego-cost',
  category: 'driving',
  title: 'Rego for 3, 6 or 12 months',
  summary: 'Compare paying your vehicle licence (rego) for 3, 6 or 12 months at a time and see what short terms cost over a year.',
  keywords: ['rego cost nz', 'car rego 3 months vs 12 months', 'vehicle licence fee nz 2026'],
  inputs: {
    vehicle: { type: 'select', label: 'Vehicle', default: 'petrol', options: { petrol: 'Petrol car', other: 'Diesel or electric car', custom: 'Enter my own fees' }, help: 'Car fees are those reported for licences from 1 July 2026. We could not confirm them with NZTA directly, so check yours.' },
    three: { type: 'number', label: '3 month fee', default: 51.85, min: 0.01, max: 5000, prefix: '$', showIf: { field: 'vehicle', in: ['custom'] } },
    six: { type: 'number', label: '6 month fee', default: 95.06, min: 0.01, max: 5000, prefix: '$', showIf: { field: 'vehicle', in: ['custom'] } },
    twelve: { type: 'number', label: '12 month fee', default: 181.45, min: 0.01, max: 5000, prefix: '$', showIf: { field: 'vehicle', in: ['custom'] } },
    cars: { type: 'number', label: 'Number of vehicles', default: 1, min: 1, max: 100, integer: true },
  },
  how: ['A year of cover needs four 3-month, two 6-month or one 12-month licence. The administration fee is charged each time, so shorter terms cost more.', 'Fees include GST, the ACC levy and the online administration fee. Diesel and electric cars pay more because petrol cars pay part of the ACC levy at the pump.'],
  sources: ['nzta-rego'],
  run({ vehicle, three, six, twelve, cars }) {
    const [a, b, c] = vehicle === 'custom' ? [three, six, twelve] : FEES[vehicle];
    const yearly = [a * 4, b * 2, c].map((v) => v * cars);
    const names = ['3 months at a time', '6 months at a time', '12 months'];
    return {
      results: [
        { label: '12 months at once', value: money(yearly[2]) },
        { label: 'Extra cost of 3-month terms', value: `${money(yearly[0] - yearly[2])} a year` },
        { label: 'Extra cost of 6-month terms', value: `${money(yearly[1] - yearly[2])} a year` },
        { label: 'Extra for 3-month terms as a share', value: pct((yearly[0] / yearly[2] - 1) * 100, 1) },
        { label: 'Average a week', value: money(yearly[2] / 52) },
      ],
      tables: [{ caption: 'Cost of a year of rego', head: ['Paying', 'Each time', 'Over a year'], rows: [a, b, c].map((fee, i) => [names[i], money(fee * cars), money(yearly[i])]) }],
      notes: ['Not driving it? Put the rego on hold (exemption) before it expires, for at least three months, and keep the vehicle off the road.'],
    };
  },
});
