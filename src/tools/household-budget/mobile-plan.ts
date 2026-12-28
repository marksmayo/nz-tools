import { money, num } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool, type NumberField } from '../../lib/types';

const gb = (label: string, value: number, help?: string): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 10_000, suffix: 'GB', help });

export default defineTool({
  slug: 'mobile-plan',
  category: 'household-budget',
  title: 'Prepay vs monthly mobile plan',
  summary: 'Compare a prepay pack with a monthly mobile plan for the data you use, including the extra pack 28-day renewals add each year.',
  keywords: ['prepay vs plan nz', 'mobile plan comparison nz', '28 day prepay pack', 'cheapest mobile plan nz'],
  inputs: {
    use: gb('Data you use in a month', 5, 'Your phone settings or your provider\'s app will show this.'),
    pack: dollars('Prepay: price of a pack', 20, { max: 1000 }),
    days: whole('Prepay: each pack lasts', 28, { min: 1, max: 366, suffix: 'days' }),
    packData: gb('Prepay: data in a pack', 4),
    packExtra: dollars('Prepay: extra data', 10, { max: 1000, suffix: 'per GB' }),
    plan: dollars('Plan: price', 40, { max: 1000, suffix: 'a month' }),
    planData: gb('Plan: data included', 12),
    planExtra: dollars('Plan: extra data', 10, { max: 1000, suffix: 'per GB' }),
  },
  how: [
    'A 28-day pack renews about 13 times a year, not 12, so a $20 pack costs about $261 a year. We count 365 days divided by the length of the pack.',
    'Your monthly data is spread evenly over the year. Anything above what is included is charged at the extra data price. Rollover data, texts and calls overseas are left out.',
    'The starting prices are examples, not real plans. If you go well over your allowance, compare the next pack up as well.',
  ],
  run({ use, pack, days, packData, packExtra, plan, planData, planExtra }) {
    const packs = 365 / days;
    const over = Math.max(0, (use * 12) / packs - packData) * packs;
    const prepay = packs * pack + over * packExtra;
    const planOver = Math.max(0, use - planData) * 12;
    const monthly = plan * 12 + planOver * planExtra;
    return {
      results: [
        { label: 'Cheaper for you', value: cheaper(prepay, monthly, 'Prepay', 'Monthly plan') },
        { label: 'Saving a year', value: money(Math.abs(prepay - monthly)) },
        { label: 'Prepay a year', value: money(prepay) },
        { label: 'Plan a year', value: money(monthly) },
        { label: 'Prepay packs a year', value: num(packs, 1) },
        { label: 'Extra data on prepay', value: `${num(over, 1)} GB a year` },
      ],
    };
  },
});
