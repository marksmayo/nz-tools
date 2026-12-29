import { payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, wholeYears, yearlyRate } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rental-cashflow',
  category: 'property',
  title: 'Rental property cash flow calculator',
  summary: 'See whether a rental pays for itself each week, or how much you would need to top up after the mortgage and costs.',
  keywords: ['rental property cash flow nz', 'investment property calculator', 'rental top up per week', 'negatively geared property nz'],
  inputs: {
    rent: dollars('Rent', 620, { min: 1, suffix: 'a week' }),
    weeks: { type: 'number', label: 'Weeks rented each year', default: 50, min: 1, max: 52, suffix: 'weeks' },
    management: percent('Property management', 8, { max: 50, help: 'Share of rent collected, with GST.' }),
    loan: dollars('Mortgage', 455_000),
    rate: yearlyRate('Interest rate', 5.5),
    type: { type: 'select', label: 'Mortgage type', options: { only: 'Interest-only', table: 'Principal and interest' }, default: 'only' },
    years: wholeYears('Loan term', 30, { showIf: { field: 'type', in: ['table'] } }),
    costs: dollars('Rates, insurance and body corporate', 6_500, { suffix: 'a year' }),
    upkeep: dollars('Repairs and maintenance', 3_000, { suffix: 'a year', help: 'An estimate to replace. Budget for this even in quiet years.' }),
  },
  how: [
    'Rent collected, less management, mortgage repayments, fixed costs and repairs, gives the yearly cash flow. We divide by 52 for a weekly figure.',
    'This is before tax. A rental can run at a cash loss and still have tax to pay, because principal repayments are not deductible. Rental losses generally cannot be used against your wages: they carry forward to future rental income.',
  ],
  sources: ['ird-property-interest'],
  run({ rent, weeks, management, loan, rate, type, years, costs, upkeep }) {
    const kept = 1 - management / 100;
    const collected = rent * weeks;
    const mortgage = type === 'only' ? (loan * rate) / 100 : payment(loan, rate / 1200, years * 12) * 12;
    const out = mortgage + costs + upkeep;
    const flow = collected * kept - out;
    return {
      results: [
        { label: 'Weekly result', value: flow >= 0 ? `${money(flow / 52)} surplus` : `${money(-flow / 52)} top-up needed` },
        { label: 'Yearly result', value: money(flow, 0) },
        { label: 'Mortgage payments a year', value: money(mortgage, 0) },
        { label: 'Rent needed to break even', value: `${money(out / (weeks * kept), 0)} a week` },
      ],
      tables: [{
        caption: 'Yearly cash flow', head: ['Item', 'Amount'],
        rows: [
          ['Rent collected', money(collected, 0)], ['Management', money(-collected * (1 - kept), 0)], ['Mortgage', money(-mortgage, 0)],
          ['Rates, insurance and body corporate', money(-costs, 0)], ['Repairs', money(-upkeep, 0)], ['Left over', money(flow, 0)],
        ],
      }],
    };
  },
});
