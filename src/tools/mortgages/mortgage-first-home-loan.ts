import { payment } from '../../lib/finance';
import { money, pct } from '../../lib/format';
import { dollars, percent, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-first-home-loan',
  category: 'mortgages',
  title: 'First Home Loan income check',
  summary: 'Check your income and 5% deposit against the Kāinga Ora First Home Loan rules, with the insurance fee included.',
  keywords: ['first home loan nz', 'kāinga ora first home loan income cap', '5% deposit home loan', 'first home buyer eligibility'],
  inputs: {
    buyer: { type: 'select', label: 'Who is buying', options: { one: 'One buyer, no dependants', dependants: 'One buyer with dependants', group: 'Two or more buyers' }, default: 'group' },
    income: dollars('Total income before tax, last 12 months', 140_000),
    price: dollars('House price', 650_000, { min: 1 }),
    deposit: dollars('Deposit, including KiwiSaver', 40_000),
    capOne: dollars('Income cap, one buyer', 95_000, { help: 'The Kāinga Ora cap in December 2026. A higher cap has been proposed, so check it before you apply.' }),
    capGroup: dollars('Income cap, dependants or two or more buyers', 150_000, { help: 'The Kāinga Ora cap in December 2026.' }),
    fee: percent('Lender’s mortgage insurance', 1.2, { max: 10, help: 'Share of the loan. Lenders and brokers quote 1.2% since July 2025, and it can be added to the loan. Ask your lender to confirm it.' }),
    rate: yearlyRate('Interest rate', 5.5),
    years: wholeYears('Loan term', 30),
  },
  how: [
    'A First Home Loan lets eligible buyers purchase with a 5% deposit through participating lenders, with Kāinga Ora underwriting the loan.',
    'This checks two of the rules: income over the last 12 months against the cap for your household, and a deposit of at least 5% of the price. The insurance fee is added to the loan.',
    'Other rules cover residency, owning property already and living in the home. The lender decides, and also applies its own affordability test. Not every bank offers these loans.',
  ],
  sources: ['first-home-loan'],
  run({ buyer, income, price, deposit, capOne, capGroup, fee, rate, years }) {
    if (deposit >= price) throw new ToolError('Your deposit covers the whole price, so you do not need a loan.');
    const cap = buyer === 'one' ? capOne : capGroup;
    const need = price * 0.05;
    const incomeOk = income <= cap;
    const depositOk = deposit >= need;
    const insurance = ((price - deposit) * fee) / 100;
    const loan = price - deposit + insurance;
    return {
      results: [
        { label: 'Result', value: incomeOk && depositOk ? 'Meets both checks' : incomeOk ? 'Deposit too small' : depositOk ? 'Income over the cap' : 'Income over the cap and deposit too small' },
        { label: 'Income compared with the cap', value: `${money(Math.abs(cap - income), 0)} ${incomeOk ? 'under' : 'over'}` },
        { label: 'Smallest deposit (5%)', value: money(need, 0) },
        { label: 'Your deposit', value: pct((deposit / price) * 100, 1) },
        { label: 'Insurance fee', value: money(insurance, 0) },
        { label: 'Loan including the fee', value: money(loan, 0) },
        { label: 'Fortnightly repayment', value: money(payment(loan, rate / 2600, years * 26)) },
      ],
    };
  },
});
