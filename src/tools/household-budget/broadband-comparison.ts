import { money } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars, whole, yearLabels } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const plan = (k: string, monthly: number, promo: number, months: number, setup: number, credit: number) => ({
  monthly: dollars(`Plan ${k}: normal price`, monthly, { max: 1000, suffix: 'a month' }),
  promo: dollars(`Plan ${k}: special price`, promo, { max: 1000, suffix: 'a month' }),
  months: whole(`Plan ${k}: months at the special price`, months, { max: 60 }),
  setup: dollars(`Plan ${k}: setup, modem and delivery`, setup, { max: 5000 }),
  credit: dollars(`Plan ${k}: joining credit`, credit, { max: 5000 }),
});
const [a, b] = [plan('A', 95, 75, 6, 15, 0), plan('B', 85, 85, 0, 100, 150)];

export default defineTool({
  slug: 'broadband-comparison',
  category: 'household-budget',
  title: 'Broadband plan comparison',
  summary: 'Compare two broadband plans on total cost, counting introductory prices, setup and modem fees and joining credits.',
  keywords: ['broadband comparison nz', 'compare internet plans', 'fibre plan cost', 'cheapest broadband nz'],
  inputs: {
    term: whole('Compare over', 12, { min: 1, max: 60, suffix: 'months' }),
    monthlyA: a.monthly, promoA: a.promo, monthsA: a.months, setupA: a.setup, creditA: a.credit,
    monthlyB: b.monthly, promoB: b.promo, monthsB: b.months, setupB: b.setup, creditB: b.credit,
  },
  how: [
    'Total = months at the special price + months at the normal price + setup costs - credits, over the time you choose.',
    'Specials flatter a short comparison. Try 24 or 36 months if you are unlikely to switch again. Check for early exit fees, and whether you must send the modem back.',
    'The starting prices are examples, not real plans.',
  ],
  run({ term, monthlyA, promoA, monthsA, setupA, creditA, monthlyB, promoB, monthsB, setupB, creditB }) {
    const upTo = (monthly: number, promo: number, months: number, fixed: number) => (m: number) =>
      fixed + Math.min(m, months) * promo + Math.max(0, m - months) * monthly;
    const costA = upTo(monthlyA, promoA, monthsA, setupA - creditA);
    const costB = upTo(monthlyB, promoB, monthsB, setupB - creditB);
    const [totalA, totalB] = [costA(term), costB(term)];
    const labels = yearLabels(term).slice(1);
    return {
      results: [
        { label: 'Cheaper plan', value: cheaper(totalA, totalB, 'Plan A', 'Plan B') },
        { label: 'Saving', value: money(Math.abs(totalA - totalB)) },
        { label: 'Plan A total', value: money(totalA) },
        { label: 'Plan B total', value: money(totalB) },
        { label: 'Plan A average', value: `${money(totalA / term)} a month` },
        { label: 'Plan B average', value: `${money(totalB / term)} a month` },
      ],
      charts: [{
        type: 'line', title: 'Total paid so far', labels, xLabel: 'Months', format: 'money',
        series: [{ name: 'Plan A', values: labels.map((m) => costA(Number(m))) }, { name: 'Plan B', values: labels.map((m) => costB(Number(m))) }],
      }],
    };
  },
});
