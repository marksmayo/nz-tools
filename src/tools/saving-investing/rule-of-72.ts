import { num, pct } from '../../lib/format';
import { percent } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rule-of-72',
  category: 'saving-investing',
  title: 'Rule of 72 calculator',
  summary: 'Find how many years it takes to double your money at a given return, or the return you need to double it in time.',
  keywords: ['rule of 72', 'how long to double my money', 'doubling time calculator', 'double your investment'],
  inputs: {
    mode: { type: 'select', label: 'Work out', options: { years: 'Years to double', rate: 'Return needed' }, default: 'years' },
    rate: percent('Return', 6, { min: 0.1, max: 100, suffix: '% a year', showIf: { field: 'mode', in: ['years'] } }),
    years: percent('Double it in', 10, { min: 0.5, max: 100, suffix: 'years', showIf: { field: 'mode', in: ['rate'] } }),
  },
  how: [
    'The shortcut: 72 divided by the yearly return is roughly the years to double. It works both ways and is closest for returns of about 6% to 10%.',
    'The exact answer uses logarithms: ln 2 / ln(1 + return), with the return added once a year.',
    'It also works for inflation (how soon prices double) and for debt left unpaid.',
  ],
  run({ mode, rate, years }) {
    const table = {
      caption: 'Years to double at common returns', head: ['Return', 'Rule of 72', 'Exact'],
      rows: [2, 3, 4, 6, 8, 10, 12].map((r) => [pct(r), num(72 / r, 1), num(Math.log(2) / Math.log(1 + r / 100), 1)]),
    };
    if (mode === 'rate') {
      return {
        results: [
          { label: 'Rule of 72 return', value: `${pct(72 / years)} a year` },
          { label: 'Exact return', value: `${pct((2 ** (1 / years) - 1) * 100)} a year` },
        ],
        tables: [table],
      };
    }
    const exact = (multiple: number) => `${num(Math.log(multiple) / Math.log(1 + rate / 100), 1)} years`;
    return {
      results: [
        { label: 'Rule of 72 estimate', value: `${num(72 / rate, 1)} years` },
        { label: 'Exact time to double', value: exact(2) },
        { label: 'Time to triple', value: exact(3) },
        { label: 'Time to grow ten times', value: exact(10) },
      ],
      tables: [table],
    };
  },
});
