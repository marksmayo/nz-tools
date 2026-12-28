import { amortise, payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, span, whole } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

const debt = (n: number, balance: number, rate: number, pay: number) => ({
  [`balance${n}`]: dollars(`Debt ${n}: balance`, balance, { max: 1_000_000 }),
  [`rate${n}`]: percent(`Debt ${n}: interest rate`, rate, { suffix: '% a year' }),
  [`pay${n}`]: dollars(`Debt ${n}: what you pay now`, pay, { max: 100_000, suffix: 'a month' }),
});

export default defineTool({
  slug: 'debt-consolidation',
  category: 'saving-investing',
  title: 'Debt consolidation calculator',
  summary: 'Check whether rolling up to three debts into one loan really saves money once fees and a longer term are counted.',
  keywords: ['debt consolidation calculator nz', 'debt consolidation loan', 'combine debts into one loan', 'is debt consolidation worth it'],
  inputs: {
    ...debt(1, 6000, 20.95, 250),
    ...debt(2, 3000, 27.5, 150),
    ...debt(3, 0, 0, 0),
    rate: percent('New loan: interest rate', 13.95, { suffix: '% a year', help: 'An example. Use the rate you have been offered.' }),
    years: whole('New loan: term', 3, { min: 1, max: 30, suffix: 'years' }),
    fee: dollars('New loan: fees', 250, { max: 50_000, help: 'Added to the loan. Include any early repayment charges on the old debts.' }),
  },
  how: [
    'We work out the interest left to pay on each debt if you carry on with your current payments, then the interest and fees on one new loan that clears them all.',
    'A lower rate can still cost more if the new loan runs for longer. Try a shorter term, or keep paying what you pay now.',
    'It only helps if the old cards and accounts stay at zero. For free, confidential help with debt call MoneyTalks on 0800 345 123.',
  ],
  sources: ['sorted'],
  run(v) {
    const values: Record<string, number> = v;
    let owing = 0;
    let paying = 0;
    let interest = 0;
    let months = 0;
    for (const n of [1, 2, 3]) {
      const [balance, r, pay] = [values[`balance${n}`], values[`rate${n}`] / 1200, values[`pay${n}`]];
      if (balance === 0) continue;
      if (pay <= balance * r) {
        throw new ToolError(`Debt ${n} never clears at that payment. Enter more than ${money(balance * r)} a month.`);
      }
      const run = amortise(balance, r, pay);
      owing += balance;
      paying += pay;
      interest += run.interest;
      months = Math.max(months, run.periods);
    }
    if (owing === 0) throw new ToolError('Enter a balance for at least one debt.');
    const n = v.years * 12;
    const monthly = payment(owing + v.fee, v.rate / 1200, n);
    const cost = monthly * n - owing;
    const saving = interest - cost;
    return {
      results: [
        { label: 'One loan would', value: saving >= 0 ? `Save ${money(saving)}` : `Cost ${money(-saving)} more` },
        { label: 'New monthly repayment', value: money(monthly) },
        { label: 'What you pay each month now', value: money(paying) },
        { label: 'Interest left on current debts', value: money(interest) },
        { label: 'Interest and fees on the new loan', value: money(cost) },
        { label: 'Current debts cleared in', value: span(months) },
        { label: 'New loan cleared in', value: span(n) },
      ],
    };
  },
});
