import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DAMP = { mild: 0.15, damp: 0.25, wet: 0.35 } as const;

export default defineTool({
  slug: 'dehumidifier-cost',
  category: 'energy',
  title: 'Dehumidifier cost and size',
  summary: 'Find the dehumidifier size in litres a day for your space and what it costs to run each month and per litre collected.',
  keywords: ['dehumidifier running cost nz', 'what size dehumidifier do I need', 'damp house dehumidifier'],
  inputs: {
    area: { type: 'number', label: 'Space to dry', default: 60, min: 5, max: 500, suffix: 'm²' },
    damp: { type: 'select', label: 'How damp is it?', default: 'damp', options: { mild: 'Some condensation on windows', damp: 'Musty smell or regular condensation', wet: 'Visible mould or wet walls' } },
    watts: { type: 'number', label: 'Power draw', default: 300, min: 50, max: 3000, suffix: 'W', help: 'On the label.' },
    capacity: { type: 'number', label: 'Rated extraction', default: 16, min: 1, max: 150, suffix: 'litres a day' },
    hours: { type: 'number', label: 'Time running', default: 8, min: 0.5, max: 24, suffix: 'hours a day' },
    price: POWER_PRICE,
  },
  how: [
    'The suggested size uses a rule of thumb of 0.15, 0.25 or 0.35 litres a day per square metre, depending on how damp the space is. It is an estimate, not a standard.',
    'Ratings are measured in warm, very humid air. We count half the rated extraction to reflect a cool New Zealand room.',
  ],
  run({ area, damp, watts, capacity, hours, price }) {
    const kwh = (watts * hours) / 1000;
    const litres = (capacity / 2) * (hours / 24);
    return {
      results: [
        { label: 'Suggested size', value: `${num(Math.ceil(Number((area * DAMP[damp]).toFixed(6))))} litres a day` },
        { label: 'Running cost a month', value: money(dollars(kwh * 30, price)) },
        { label: 'Running cost a day', value: money(dollars(kwh, price)) },
        { label: 'Water collected a day', value: `${num(litres, 1)} litres` },
        { label: 'Cost per litre', value: money(dollars(kwh, price) / litres) },
      ],
      notes: ['Fix the cause first: leaks, wet ground under the house, and showers or dryers without outside vents. Desiccant models work better than compressor models below about 15°C.'],
    };
  },
});
