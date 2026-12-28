import { dollars, POWER_PRICE, waterKwh } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const LOSS = { good: 8, average: 13, poor: 22 } as const;

export default defineTool({
  slug: 'spa-pool-cost',
  category: 'energy',
  title: 'Spa pool running cost',
  summary: 'Estimate spa pool power costs from water temperature, cover and insulation, how often you use it, and the first heat-up.',
  keywords: ['spa pool running cost nz', 'how much power does a spa use', 'spa pool cost per month'],
  inputs: {
    litres: { type: 'number', label: 'Water volume', default: 1200, min: 200, max: 20_000, suffix: 'litres' },
    water: { type: 'number', label: 'Water temperature', default: 38, min: 20, max: 40, suffix: '°C', help: 'Health advice is no hotter than 40°C.' },
    air: { type: 'number', label: 'Average outdoor temperature', default: 13, min: -5, max: 30, suffix: '°C', help: 'Yearly average: about 15 in Auckland, 13 in Wellington, 11 to 12 in Christchurch.' },
    insulation: { type: 'select', label: 'Cover and insulation', default: 'average', options: { good: 'Good: thick, tight cover and full foam', average: 'Average', poor: 'Poor: old or waterlogged cover' } },
    open: { type: 'number', label: 'Time with the cover off', default: 3, min: 0, max: 100, suffix: 'hours a week' },
    pump: { type: 'number', label: 'Filtering and jets', default: 1.5, min: 0, max: 20, suffix: 'kWh a day', help: 'Estimate.' },
    cop: { type: 'select', label: 'Heater', default: 'electric', options: { electric: 'Electric element', heatpump: 'Heat pump (COP 4)' } },
    price: POWER_PRICE,
  },
  how: [
    'Heat escapes in proportion to how much warmer the water is than the air. We use 8, 13 or 22 watts per degree for good, average or poor insulation with the cover on.',
    'With the cover off we allow 2 kW of extra loss. These are estimates for a family-size spa: compare with your meter over a week for a better figure.',
  ],
  run({ litres, water, air, insulation, open, pump, cop, price }) {
    if (water <= air) throw new ToolError('The water is no warmer than the air, so there is nothing to heat. Raise the water temperature.');
    const eff = cop === 'electric' ? 1 : 4;
    const daily = (w: number) => ((LOSS[insulation] * (w - air) * 24) / 1000 + (open / 7) * 2) / eff + pump;
    const kwh = daily(water);
    return {
      results: [
        { label: 'Cost a month', value: money(dollars(kwh * 365 / 12, price)) },
        { label: 'Cost a year', value: money(dollars(kwh * 365, price), 0) },
        { label: 'Energy a day', value: `${num(kwh, 1)} kWh` },
        { label: 'First heat-up from cold', value: money(dollars(waterKwh(litres, water - 14) / eff, price)) },
        { label: 'Saved a year by 1°C cooler', value: money(dollars((kwh - daily(water - 1)) * 365, price), 0) },
      ],
      notes: ['The first heat-up assumes 14°C tap water. Winter months cost more than this yearly average and summer months less.', 'Chemicals, water and servicing are extra. Pools and spas must meet child safety barrier rules.'],
    };
  },
});
