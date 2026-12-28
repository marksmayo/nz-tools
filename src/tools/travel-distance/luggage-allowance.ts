import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const RULES = {
  airnzCarry: 'Air New Zealand carry-on, economy', airnzChecked: 'Air New Zealand checked bag',
  jetstar: 'Jetstar carry-on, starter fare', custom: 'Another airline',
} as const;
const side = (label: string, value: number) =>
  ({ type: 'number', label, default: value, min: 1, max: 400, suffix: 'cm' } as const);
const custom = { field: 'rule', in: ['custom'] } as const;

export default defineTool({
  slug: 'luggage-allowance',
  category: 'travel-distance',
  title: 'Luggage size and weight checker',
  summary: 'Check your bag against Air New Zealand, Jetstar or your own airline limits, in linear centimetres and kilograms.',
  keywords: ['air nz carry on size', 'jetstar carry on 7kg', 'linear cm luggage calculator', 'baggage allowance nz'],
  inputs: {
    length: side('Height', 55), width: side('Width', 38), depth: side('Depth', 23),
    weight: { type: 'number', label: 'Packed weight', default: 7, min: 0, max: 200, suffix: 'kg', help: 'For Jetstar, add your handbag or laptop bag.' },
    rule: { type: 'select', label: 'Allowance', options: RULES, default: 'airnzCarry' },
    maxLinear: { type: 'number', label: 'Most linear centimetres', default: 158, min: 1, max: 500, suffix: 'cm', showIf: custom },
    maxWeight: { type: 'number', label: 'Most weight', default: 23, min: 1, max: 200, suffix: 'kg', showIf: custom },
  },
  how: [
    'Linear size is height plus width plus depth. Measure with wheels, handles and pockets included.',
    'Limits as published in 2026: Air New Zealand economy carry-on 118 cm and 7 kg, Air New Zealand checked bags 158 cm and 23 kg, and Jetstar carry-on 56 x 36 x 23 cm with 7 kg across both items. Jetstar moves to a system based on size from 2 February 2027, so its weight limit may no longer apply after that.',
    'Fare types, cabins, status and partner airlines change the allowance. Your booking has the final word.',
  ],
  sources: ['airnz-bags', 'jetstar-bags'],
  run({ length, width, depth, weight, rule, maxLinear, maxWeight }) {
    const limits = {
      airnzCarry: { linear: 118, kg: 7 }, airnzChecked: { linear: 158, kg: 23 },
      jetstar: { linear: 115, kg: 7 }, custom: { linear: maxLinear, kg: maxWeight },
    }[rule];
    const linear = length + width + depth;
    const sides = [length, width, depth].sort((a, b) => b - a);
    const box = [56, 36, 23];
    const sizeOk = rule === 'jetstar' ? sides.every((s, i) => s <= box[i]) : linear <= limits.linear;
    const weightOk = weight <= limits.kg;
    const over = [...(sizeOk ? [] : ['size']), ...(weightOk ? [] : ['weight'])];
    const spare = (left: number, unit: string) => `${num(Math.abs(left), 1)} ${unit} ${left < 0 ? 'over' : 'to spare'}`;
    return {
      results: [
        { label: 'Result', value: over.length ? `Over the limit on ${over.join(' and ')}` : 'Within the limits' },
        { label: 'Linear size', value: `${num(linear, 1)} cm` },
        { label: 'Size limit', value: rule === 'jetstar' ? '56 x 36 x 23 cm' : `${num(limits.linear, 1)} cm linear` },
        { label: 'Weight', value: spare(limits.kg - weight, 'kg') },
        { label: 'Volume', value: `${num((length * width * depth) / 1000, 0)} L` },
      ],
    };
  },
});
