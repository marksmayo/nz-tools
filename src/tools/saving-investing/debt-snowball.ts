import { money, num } from '../../lib/format';
import { dollars, percent, span } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

interface Debt { name: string; balance: number; rate: number; min: number }
const LIMIT = 600;

/** Pay every minimum, then put what is left on the debts in the order given. */
function payOff(debts: Debt[], extra: number) {
  const left = debts.map((d) => d.balance);
  const cleared = debts.map(() => 0);
  const budget = extra + debts.reduce((t, d) => t + d.min, 0);
  let interest = 0;
  let month = 0;
  while (left.some((b) => b > 0)) {
    if (++month > LIMIT) throw new ToolError('These payments would take more than 50 years to clear the debts. Pay more each month.');
    let pool = budget;
    const pay = (i: number, most: number) => {
      const amount = Math.min(left[i], most, pool);
      pool -= amount;
      left[i] = left[i] - amount < 0.005 ? 0 : left[i] - amount;
      if (left[i] === 0) cleared[i] ||= month;
    };
    debts.forEach((d, i) => {
      const charge = (left[i] * d.rate) / 1200;
      interest += charge;
      left[i] += charge;
    });
    debts.forEach((d, i) => pay(i, d.min));
    debts.forEach((_, i) => pay(i, Infinity));
  }
  return { month, interest, rows: debts.map((d, i) => [d.name, span(cleared[i])]) };
}
const debt = (n: number, balance: number, rate: number, min: number) => ({
  [`balance${n}`]: dollars(`Debt ${n}: balance`, balance, { max: 1_000_000 }),
  [`rate${n}`]: percent(`Debt ${n}: interest rate`, rate, { suffix: '% a year' }),
  [`min${n}`]: dollars(`Debt ${n}: minimum payment`, min, { max: 100_000, suffix: 'a month' }),
});

export default defineTool({
  slug: 'debt-snowball',
  category: 'saving-investing',
  title: 'Debt snowball vs avalanche calculator',
  summary: 'Compare paying off the smallest debt first (snowball) with the dearest first (avalanche) for up to four debts.',
  keywords: ['debt snowball calculator', 'debt avalanche', 'pay off debt faster nz', 'which debt to pay first'],
  inputs: {
    extra: dollars('Extra you can pay', 200, { max: 100_000, suffix: 'a month', help: 'On top of all the minimum payments.' }),
    ...debt(1, 3500, 21, 105),
    ...debt(2, 1200, 28, 60),
    ...debt(3, 9000, 13, 250),
    ...debt(4, 0, 0, 0),
  },
  how: [
    'Every month each debt gets its minimum payment. The extra, plus the minimums from debts already cleared, goes on one target debt.',
    'Snowball targets the smallest balance, for quick wins. Avalanche targets the highest interest rate, which costs the least interest overall.',
    'Interest is charged monthly. Leave a balance at 0 if you have fewer debts. Always make the minimum payments on time.',
    'If you are struggling with debt, MoneyTalks (0800 345 123) gives free, confidential help.',
  ],
  sources: ['sorted'],
  run(v) {
    const values: Record<string, number> = v;
    const debts = [1, 2, 3, 4].map((n) =>
      ({ name: `Debt ${n}`, balance: values[`balance${n}`], rate: values[`rate${n}`], min: values[`min${n}`] }))
      .filter((d) => d.balance > 0);
    if (debts.length === 0) throw new ToolError('Enter a balance for at least one debt.');
    const snow = payOff([...debts].sort((a, b) => a.balance - b.balance), v.extra);
    const ava = payOff([...debts].sort((a, b) => b.rate - a.rate), v.extra);
    return {
      results: [
        { label: 'Avalanche saves', value: money(snow.interest - ava.interest) },
        { label: 'Snowball: debt free in', value: span(snow.month) },
        { label: 'Snowball: total interest', value: money(snow.interest) },
        { label: 'Avalanche: debt free in', value: span(ava.month) },
        { label: 'Avalanche: total interest', value: money(ava.interest) },
        { label: 'Total owing now', value: money(debts.reduce((t, d) => t + d.balance, 0)) },
        { label: 'Debts included', value: num(debts.length) },
      ],
      tables: [
        { caption: 'Snowball order', head: ['Debt', 'Cleared after'], rows: snow.rows },
        { caption: 'Avalanche order', head: ['Debt', 'Cleared after'], rows: ava.rows },
      ],
    };
  },
});
