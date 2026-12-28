import { payment, solve } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

const TOP = 30;

export default defineTool({
  slug: 'mortgage-serviceability-test',
  category: 'mortgages',
  title: 'Bank test-rate affordability check',
  summary: 'Check whether your budget covers a mortgage at the higher rate banks use to test you, and find your breaking point.',
  keywords: ['mortgage serviceability calculator nz', 'bank test rate', 'mortgage stress test rate', 'can i afford this mortgage'],
  inputs: {
    loan: dollars('Loan you want', 600_000, { min: 1 }),
    years: wholeYears('Loan term', 30),
    rate: yearlyRate('Rate you would really pay', 5.19),
    test: yearlyRate('Bank test rate', 7.1, { help: 'Big banks tested at about 7.1% in December 2026. Ask your lender for its current rate.' }),
    income: dollars('Household take-home pay', 9_500, { suffix: 'a month' }),
    living: dollars('Living costs', 4_500, { suffix: 'a month', help: 'Food, power, transport, insurance, rates, childcare and fun. Leave out rent you will stop paying.' }),
    debts: dollars('Other debt repayments', 300, { suffix: 'a month' }),
  },
  how: [
    'The bank asks whether you could still pay if rates went up. We work out the repayment at the test rate and take it, your living costs and other debts from your take-home pay.',
    'The breaking point is the interest rate at which your budget would be exactly used up.',
    'Banks use their own minimum living costs, trim some types of income and assume card limits are fully used, so their result can be tighter than this one.',
  ],
  sources: ['mortgage-test-rates'],
  run({ loan, years, rate, test, income, living, debts }) {
    const n = years * 12;
    const at = (percent: number) => payment(loan, percent / 1200, n);
    const available = income - living - debts;
    const left = available - at(test);
    const limit = at(0) > available ? 'Not affordable at any rate'
      : at(TOP) <= available ? `Over ${TOP}%`
      : pct(solve((x) => at(x) - available, 0, TOP));
    return {
      results: [
        { label: 'At the test rate', value: left >= 0 ? `Pass, ${money(left, 0)} a month spare` : `Short by ${money(-left, 0)} a month` },
        { label: 'Repayment at the test rate', value: money(at(test)) },
        { label: 'Repayment you would really pay', value: money(at(rate)) },
        { label: 'Available for a mortgage', value: money(available, 0) },
        { label: 'Your breaking point', value: limit },
      ],
    };
  },
});
