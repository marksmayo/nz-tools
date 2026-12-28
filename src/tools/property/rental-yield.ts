import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rental-yield',
  category: 'property',
  title: 'Rental yield calculator',
  summary: 'Work out the gross and net yield on a rental property from its price, weekly rent, vacancies and yearly costs.',
  keywords: ['rental yield calculator nz', 'gross yield', 'net rental yield', 'investment property yield'],
  inputs: {
    price: dollars('Purchase price or value', 650_000, { min: 1 }),
    setup: dollars('Buying and set-up costs', 10_000, { help: 'Legal fees, reports, and work to meet healthy homes standards.' }),
    rent: dollars('Rent', 620, { suffix: 'a week' }),
    vacant: { type: 'number', label: 'Weeks empty each year', default: 2, min: 0, max: 52, suffix: 'weeks' },
    management: percent('Property management', 8, { help: 'Share of rent collected, with GST. Use 0 if you manage it yourself.' }),
    rates: dollars('Council and water rates', 4_000, { suffix: 'a year' }),
    insurance: dollars('Insurance', 2_500, { suffix: 'a year' }),
    upkeep: dollars('Repairs and body corporate', 3_000, { suffix: 'a year' }),
  },
  how: [
    'Gross yield is 52 weeks of rent divided by the price. It is quick and good for comparing listings.',
    'Net yield takes off empty weeks, management, rates, insurance and repairs, and divides by the full cost including set-up. Mortgage interest and tax are left out, so you can compare the property itself with other investments. The cost figures are examples to replace.',
  ],
  run({ price, setup, rent, vacant, management, rates, insurance, upkeep }) {
    const collected = rent * (52 - vacant);
    const costs = (collected * management) / 100 + rates + insurance + upkeep;
    const net = collected - costs;
    return {
      results: [
        { label: 'Gross yield', value: pct(((rent * 52) / price) * 100) },
        { label: 'Net yield', value: pct((net / (price + setup)) * 100) },
        { label: 'Rent collected a year', value: money(collected, 0) },
        { label: 'Running costs a year', value: money(costs, 0) },
        { label: 'Income before mortgage and tax', value: money(net, 0) },
        { label: 'Weekly rent for a 6% gross yield', value: money((price * 0.06) / 52, 0) },
      ],
    };
  },
});
