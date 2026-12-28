import { money, num } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'gift-budget',
  category: 'household-budget',
  title: 'Whānau gift budget and Secret Santa',
  summary: 'See what everyone buying for everyone costs your whānau, and how much each person saves by switching to Secret Santa.',
  keywords: ['secret santa budget', 'family gift budget', 'whānau christmas presents', 'how much to spend on gifts nz'],
  inputs: {
    adults: whole('Adults swapping presents', 6, { min: 3, max: 100 }),
    kids: whole('Children', 4, { max: 100 }),
    each: dollars('Usual spend per adult present', 40, { max: 10_000 }),
    kid: dollars('Spend per child present', 25, { max: 10_000 }),
    santa: dollars('Secret Santa limit', 60, { max: 10_000 }),
  },
  how: [
    'Now: every adult buys for every other adult and for every child. With Secret Santa each adult draws one name and buys one present up to the limit. Children still get a present from every adult.',
    'With six adults, 30 adult presents become six. A higher limit can still save money and means one good present each.',
  ],
  run({ adults, kids, each, kid, santa }) {
    const forKids = kids * kid;
    const now = (adults - 1) * each + forKids;
    const then = santa + forKids;
    const presents = adults * (adults - 1);
    return {
      results: [
        { label: 'Each adult saves', value: money(now - then) },
        { label: 'Each adult spends now', value: money(now) },
        { label: 'With Secret Santa', value: money(then) },
        { label: 'Whole whānau saves', value: money((now - then) * adults) },
        { label: 'Fewer presents to buy', value: num(presents - adults) },
      ],
    };
  },
});
