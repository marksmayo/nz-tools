import { fixed, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'pack-weight',
  category: 'outdoors',
  title: 'Pack weight calculator',
  summary: 'Add up your tramping pack, see it as a share of your body weight, and find out how much you need to leave behind.',
  keywords: ['pack weight calculator', 'how heavy should a tramping pack be', 'backpack weight percent of body weight'],
  inputs: {
    body: { type: 'number', label: 'Your body weight', default: 70, min: 20, max: 200, suffix: 'kg' },
    limit: { type: 'number', label: 'Target share of body weight', default: 20, min: 5, max: 40, suffix: '%', help: 'A common rule of thumb is 20% for overnight trips. Use less for children or sore knees.' },
    pack: { type: 'number', label: 'Empty pack and liner', default: 2, min: 0, max: 10, suffix: 'kg' },
    sleep: { type: 'number', label: 'Tent, sleeping bag and mat', default: 3, min: 0, max: 20, suffix: 'kg' },
    clothes: { type: 'number', label: 'Spare clothes and rain gear', default: 2.5, min: 0, max: 20, suffix: 'kg' },
    other: { type: 'number', label: 'Cooking, first aid and other gear', default: 2, min: 0, max: 30, suffix: 'kg' },
    foodDay: { type: 'number', label: 'Food for each day', default: 0.8, min: 0, max: 3, suffix: 'kg' },
    days: { type: 'number', label: 'Days of food', default: 3, min: 0, max: 20, suffix: 'days' },
    water: { type: 'number', label: 'Water carried', default: 1.5, min: 0, max: 15, suffix: 'litres' },
  },
  how: [
    'Everything is added up at the start of the trip, with each litre of water counted as 1 kg. The total is divided by your body weight.',
    'The 20% target is a widely used rule of thumb, not a medical limit. Fitness, age, injuries and terrain all matter.',
  ],
  run({ body, limit, pack, sleep, clothes, other, foodDay, days, water }) {
    const food = foodDay * days;
    const total = pack + sleep + clothes + other + food + water;
    const target = (body * limit) / 100;
    const parts: [string, number][] = [['Pack', pack], ['Shelter', sleep], ['Clothes', clothes], ['Other', other], ['Food', food], ['Water', water]];
    return {
      results: [
        { label: 'Pack weight', value: `${fixed(total, 1)} kg` },
        { label: 'Share of body weight', value: pct((total / body) * 100, 1) },
        { label: 'Target weight', value: `${fixed(target, 1)} kg` },
        total > target ? { label: 'Over target by', value: `${fixed(total - target, 1)} kg` } : { label: 'Room to spare', value: `${fixed(target - total, 1)} kg` },
        { label: 'Weight on the last day', value: `${fixed(total - food, 1)} kg` },
      ],
      charts: [{ type: 'bar', title: 'Where the weight goes', labels: parts.map(([n]) => n), series: [{ name: 'Weight', values: parts.map(([, v]) => v) }], unit: 'kg' }],
      notes: ['Do not cut warm layers, rain gear, first aid, a head torch or a communication device to save weight.', 'The last-day weight assumes all food is eaten and the same water is carried.'],
    };
  },
});
