import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'trough-water',
  category: 'farm-garden',
  title: 'Stock water demand',
  summary: 'Estimate how much drinking water your stock need each day, the tank size for backup, and the flow your troughs must handle.',
  keywords: ['stock water calculator', 'litres per day dairy cow', 'trough flow rate', 'how much water do cattle drink'],
  inputs: {
    cows: { type: 'number', label: 'Milking cows', default: 200, min: 0, max: 100_000, integer: true },
    cowL: { type: 'number', label: 'Litres per milking cow', default: 70, min: 1, max: 300, suffix: 'L a day', help: 'Long-standing NZ guide figure. Allow 100 L or more for hot days.' },
    cattle: { type: 'number', label: 'Beef or dry cattle', default: 0, min: 0, max: 100_000, integer: true },
    cattleL: { type: 'number', label: 'Litres per beast', default: 45, min: 1, max: 300, suffix: 'L a day' },
    sheep: { type: 'number', label: 'Sheep', default: 0, min: 0, max: 1_000_000, integer: true },
    sheepL: { type: 'number', label: 'Litres per sheep', default: 4, min: 0.1, max: 50, suffix: 'L a day' },
    hours: { type: 'number', label: 'Hours in which they drink it', default: 8, min: 1, max: 24, suffix: 'hours', help: 'Stock mostly drink in the day and after milking. This is an estimate.' },
    backup: { type: 'number', label: 'Backup storage', default: 2, min: 0, max: 60, suffix: 'days' },
    loss: { type: 'number', label: 'Leaks and evaporation', default: 10, min: 0, max: 90, suffix: '%' },
  },
  how: [
    'Demand is animals times litres a day, increased for leaks and evaporation. Flow is that demand squeezed into the hours when stock drink.',
    'The 70 L cow figure is the guideline used on New Zealand dairy farms, and Massey research measured averages from 28 to 74 L between regions. The 45 L cattle and 4 L sheep figures are MPI drought allowances.',
    'Dairy shed washdown is extra. Water needs rise with heat, dry feed and milk production, so size the system for the hottest day.',
  ],
  sources: ['massey-stock-water', 'mpi'],
  run({ cows, cowL, cattle, cattleL, sheep, sheepL, hours, backup, loss }) {
    const drink = cows * cowL + cattle * cattleL + sheep * sheepL;
    if (drink === 0) throw new ToolError('Enter at least one animal.');
    const daily = drink / (1 - loss / 100);
    return {
      results: [
        { label: 'Water needed per day', value: `${num(daily, 0)} L` },
        { label: 'Drunk by stock', value: `${num(drink, 0)} L` },
        { label: 'Flow needed', value: `${num(daily / hours / 60, 1)} L a minute` },
        { label: 'Backup tank', value: `${num(daily * backup, 0)} L` },
        { label: 'Water per year', value: `${num(daily * 365 / 1000, 0)} m³` },
      ],
      notes: ['Going without water quickly becomes an animal welfare emergency. Check troughs every day in hot weather and after moving stock.'],
    };
  },
});
