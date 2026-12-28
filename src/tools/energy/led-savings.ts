import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'led-savings',
  category: 'energy',
  title: 'LED bulb savings calculator',
  summary: 'Find the yearly saving and payback from replacing halogen or incandescent bulbs with LEDs around your home.',
  keywords: ['led bulb savings nz', 'halogen to led payback', 'cost to run light bulb'],
  inputs: {
    bulbs: { type: 'number', label: 'Bulbs to replace', default: 10, min: 1, max: 1000, integer: true },
    old: { type: 'number', label: 'Old bulb power', default: 50, min: 1, max: 1000, suffix: 'W', help: 'Halogen downlights are often 50 W.' },
    led: { type: 'number', label: 'LED power', default: 8, min: 0.5, max: 500, suffix: 'W' },
    hours: { type: 'number', label: 'Time on', default: 3, min: 0.1, max: 24, suffix: 'hours a day' },
    cost: { type: 'number', label: 'Cost of each LED', default: 8, min: 0, max: 500, prefix: '$', help: 'Estimate. Add fitting if an electrician has to change the downlight.' },
    price: POWER_PRICE,
  },
  how: [
    'The saving is the drop in watts times hours a day times 365, at your power price. Payback is the cost of the bulbs divided by the monthly saving.',
    'LED life is counted as 15,000 hours. Old bulbs that would have needed replacing are not counted, so the real saving is a little higher.',
  ],
  sources: ['eeca'],
  run({ bulbs, old, led, hours, cost, price }) {
    if (led >= old) throw new ToolError('The LED should use less power than the old bulb. Check the two watt figures.');
    const year = (w: number) => dollars((bulbs * w * hours * 365) / 1000, price);
    const saving = year(old) - year(led);
    return {
      results: [
        { label: 'Saving a year', value: money(saving) },
        { label: 'Payback time', value: saving > 0 ? `${num((bulbs * cost) / (saving / 12), 1)} months` : 'Never with free power' },
        { label: 'Lighting cost now', value: `${money(year(old))} a year` },
        { label: 'Lighting cost with LEDs', value: `${money(year(led))} a year` },
        { label: 'LED lifetime', value: `${num(15_000 / (hours * 365), 1)} years` },
      ],
      notes: ['Recessed downlights near insulation can be a fire risk. Use fittings rated for contact with insulation.'],
    };
  },
});
