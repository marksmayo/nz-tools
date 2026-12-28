import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'equity-release',
  category: 'property',
  title: 'Usable equity calculator',
  summary: 'Find out how much equity you can borrow against in your home, and the price of a second property it could support.',
  keywords: ['usable equity calculator nz', 'use equity to buy investment property', 'home equity', 'buy second house with equity'],
  inputs: {
    value: dollars('Value of your home', 900_000, { min: 1 }),
    loan: dollars('Mortgage on it', 420_000),
    lvr: percent('Most you can borrow against your home', 80, { min: 1, help: 'Usually 80% of the value for a home you live in, or 70% for a rental.' }),
    cash: dollars('Cash to add', 0),
    deposit: percent('Deposit on the next property', 30, { min: 1, help: 'Often 30% for an existing rental and 20% for a new build or a home to live in.' }),
    costs: dollars('Buying costs', 5_000),
  },
  how: [
    'Total equity is the value less the mortgage. Usable equity is smaller, because the bank will only lend up to a set share of the value.',
    'Usable equity plus cash, less buying costs, is the deposit for the next property. Dividing it by the deposit share gives the highest price it can cover, with the rest borrowed.',
    'You still have to show you can repay all the lending, so income often sets a lower limit than equity.',
  ],
  sources: ['rbnz-lending'],
  run({ value, loan, lvr, cash, deposit, costs }) {
    const usable = Math.max(0, (value * lvr) / 100 - loan);
    const ready = Math.max(0, usable + cash - costs);
    const price = ready / (deposit / 100);
    return {
      results: [
        { label: 'Usable equity', value: money(usable, 0) },
        { label: 'Total equity', value: money(value - loan, 0) },
        { label: 'Next property price it could cover', value: money(price, 0) },
        { label: 'Total lending if you did that', value: money(loan + usable + price - ready, 0) },
        { label: 'LVR on your home now', value: pct((loan / value) * 100, 1) },
      ],
      notes: usable === 0 ? ['Your mortgage is already at or above the most you can borrow, so there is no usable equity yet.'] : [],
    };
  },
});
