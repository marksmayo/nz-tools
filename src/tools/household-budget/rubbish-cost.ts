import { money, num } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rubbish-cost',
  category: 'household-budget',
  title: 'Rubbish bags vs wheelie bin',
  summary: 'Compare council rubbish bags with a private wheelie bin over a year and find how many bags a week makes the bin cheaper.',
  keywords: ['rubbish bag cost nz', 'wheelie bin cost', 'private rubbish collection nz', 'council rubbish bags vs bin'],
  inputs: {
    bags: { type: 'number', label: 'Bags you put out', default: 1.5, min: 0, max: 50, suffix: 'a week', help: 'Use 0.5 for one a fortnight.' },
    bag: dollars('Price of a bag or tag', 4.5, { min: 0.01, max: 100, help: 'An example. Your council website or supermarket has the price.' }),
    bin: dollars('Wheelie bin price', 32, { max: 1000, help: 'An example. Get a quote for the size you need.' }),
    every: {
      type: 'select', label: 'Bin price is for', default: '12',
      options: { '12': 'A month', '1': 'A year', '4': 'Three months', '52': 'Each weekly pick-up', '26': 'Each fortnightly pick-up' },
    },
    setup: dollars('Bin delivery or setup', 0, { max: 1000, help: 'Counted in the first year.' }),
  },
  how: [
    'Bags: bags a week x 52 x price. Bin: price x payments a year, plus any setup fee.',
    'The break-even is the number of bags a week that costs the same as the bin.',
    'Some councils pay for collection through rates, so you may already have a bin. Recycling, food scraps and garden waste are not counted.',
  ],
  run({ bags, bag, bin, every, setup }) {
    const bagYear = bags * 52 * bag;
    const binYear = bin * Number(every) + setup;
    return {
      results: [
        { label: 'Cheaper option', value: cheaper(bagYear, binYear, 'Bags', 'Wheelie bin') },
        { label: 'Saving a year', value: money(Math.abs(bagYear - binYear)) },
        { label: 'Bags cost a year', value: money(bagYear) },
        { label: 'Bin costs in the first year', value: money(binYear) },
        { label: 'Break-even', value: `${num(binYear / 52 / bag, 1)} bags a week` },
      ],
    };
  },
});
