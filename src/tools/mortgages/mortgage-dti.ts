import { RATES } from '../../data/rates';
import { fixed, money } from '../../lib/format';
import { dollars } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'mortgage-dti',
  category: 'mortgages',
  title: 'Debt-to-income (DTI) ratio calculator',
  summary: 'Work out your debt-to-income ratio and see how it compares with the Reserve Bank DTI limits for owners and investors.',
  keywords: ['dti calculator nz', 'debt to income ratio nz', 'rbnz dti limits', 'dti mortgage'],
  inputs: {
    income: dollars('Household income before tax', 150_000, { min: 1, suffix: 'a year' }),
    rent: dollars('Rental income before costs', 0, { suffix: 'a year' }),
    mortgage: dollars('Home loans, including the new one', 720_000),
    cards: dollars('Credit card and overdraft limits', 10_000, { help: 'Use the full limit, not what you owe today.' }),
    other: dollars('Student, car and personal loans', 25_000),
    buyer: { type: 'select', label: 'You are buying', options: { owner: 'A home to live in', investor: 'A rental' }, default: 'owner' },
  },
  how: [
    'DTI is total debt divided by total income before tax. A DTI of 5 means you owe five times your yearly income.',
    'The Reserve Bank treats a DTI over 6 as high for owner-occupiers and over 7 as high for investors. Banks can still make 20% of their new lending above those levels, so it is a restriction and not a ban. New builds and some other loans are exempt.',
    'Banks may count some income, such as rent, overtime or bonuses, at less than its full amount, which raises your DTI.',
  ],
  sources: ['rbnz-lending'],
  run({ income, rent, mortgage, cards, other, buyer }) {
    const limit = buyer === 'owner' ? RATES.lending.ownerDti : RATES.lending.investorDti;
    const total = income + rent;
    const debt = mortgage + cards + other;
    const room = total * limit - debt;
    return {
      results: [
        { label: 'Your DTI', value: fixed(debt / total) },
        { label: 'Reserve Bank high-DTI level', value: `Over ${limit}` },
        { label: 'Total debt', value: money(debt, 0) },
        { label: 'Most debt within the level', value: money(total * limit, 0) },
        room >= 0 ? { label: 'Room left', value: money(room, 0) } : { label: 'Over by', value: money(-room, 0) },
      ],
    };
  },
});
