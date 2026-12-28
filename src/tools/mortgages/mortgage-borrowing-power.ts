import { RATES } from '../../data/rates';
import { presentValue } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, wholeYears } from '../../lib/mortgages';
import { takeHome } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-borrowing-power',
  category: 'mortgages',
  title: 'How much can I borrow for a house?',
  summary: 'Estimate your maximum home loan two ways, by debt to income and by the bank test rate, and see which one limits you.',
  keywords: ['how much can i borrow nz', 'borrowing power calculator', 'home loan affordability', 'how much mortgage can i get'],
  inputs: {
    income1: dollars('Your pay before tax', 95_000, { suffix: 'a year' }),
    income2: dollars('Partner’s pay before tax', 75_000, { suffix: 'a year' }),
    living: dollars('Household living costs', 4_500, { suffix: 'a month', help: 'Leave out rent you will stop paying. Banks apply their own minimum.' }),
    repayments: dollars('Other debt repayments', 300, { suffix: 'a month', help: 'Car loans and cards. Banks often count about 3% of card limits, even if you clear them.' }),
    debts: dollars('Other debt owing', 10_000),
    kiwisaver: { type: 'checkbox', label: 'We each put 3.5% into KiwiSaver', default: true },
    dti: { type: 'select', label: 'Buying', options: { owner: 'A home to live in', investor: 'A rental' }, default: 'owner' },
    test: percent('Bank test rate', 7.1, { max: 30, help: 'Big banks tested at about 7.1% in December 2026. Ask your lender for its current rate.' }),
    years: wholeYears('Loan term', 30),
  },
  how: [
    'Debt to income: total debt up to 6 times household income before tax for a home to live in, or 7 times for investors, less debt you already have. Banks may lend a small share above those limits.',
    'Test rate: your take-home pay on 2026/27 tax rates, less living costs and other repayments, is what is left for a mortgage. We work out the loan that amount would repay if rates were at the bank test rate.',
    'The answer is the smaller of the two. Your deposit, spending habits, job type and credit record also count, and only a lender can give a real approval. Rental income is not included.',
  ],
  sources: ['rbnz-lending', 'mortgage-test-rates', 'ird-tax-rates', 'ird-acc'],
  run({ income1, income2, living, repayments, debts, kiwisaver, dti, test, years }) {
    const multiple = dti === 'owner' ? RATES.lending.ownerDti : RATES.lending.investorDti;
    const options = { kiwisaver: kiwisaver ? RATES.kiwisaver.minRate : 0 };
    const net = (takeHome(income1, options).net + takeHome(income2, options).net) / 12;
    const spare = Math.max(0, net - living - repayments);
    const byIncome = Math.max(0, (income1 + income2) * multiple - debts);
    const byTest = presentValue(spare, test / 1200, years * 12);
    return {
      results: [
        { label: 'You could borrow about', value: money(Math.min(byIncome, byTest), 0) },
        { label: 'What limits you', value: byTest < byIncome ? 'The bank test rate' : 'Debt to income' },
        { label: 'Limit from the test rate', value: money(byTest, 0) },
        { label: 'Limit from debt to income', value: money(byIncome, 0) },
        { label: 'Take-home pay a month', value: money(net, 0) },
        { label: 'Left for a mortgage a month', value: money(spare, 0) },
      ],
    };
  },
});
