import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const INSULATION = { good: 40, average: 50, poor: 70 } as const;
const CLIMATE = { mild: 1, cool: 1.15, cold: 1.35 } as const;
const CLIMATE_NAMES = { mild: 'Upper North Island', cool: 'Lower North Island, Nelson and Marlborough', cold: 'Central Plateau and the rest of the South Island' } as const;

export default defineTool({
  slug: 'heat-pump-size',
  category: 'energy',
  title: 'Heat pump size calculator',
  summary: 'Estimate the heat pump size in kW for your room from its volume, insulation, windows and climate.',
  keywords: ['heat pump size calculator nz', 'what size heat pump do I need', 'heat pump kw per m2'],
  inputs: {
    length: { type: 'number', label: 'Room length', default: 7, min: 1, max: 50, suffix: 'm' },
    width: { type: 'number', label: 'Room width', default: 5, min: 1, max: 50, suffix: 'm' },
    height: { type: 'number', label: 'Ceiling height', default: 2.4, min: 2, max: 8, suffix: 'm' },
    insulation: { type: 'select', label: 'Insulation', options: { good: 'Good: walls, floor, ceiling and double glazing', average: 'Average: ceiling and floor only', poor: 'Poor: little or none' }, default: 'average' },
    climate: { type: 'select', label: 'Climate', options: CLIMATE_NAMES, default: 'mild' },
    glass: { type: 'checkbox', label: 'Large or mostly south-facing windows', default: false, help: 'Adds 15%.' },
  },
  how: [
    'Room volume is multiplied by a rule-of-thumb heat loss of 40, 50 or 70 watts per cubic metre for good, average or poor insulation, then by 1, 1.15 or 1.35 for climate.',
    'These factors are planning estimates, not an official standard. The suggested size is rounded up to the next half kilowatt.',
  ],
  sources: ['eeca'],
  run({ length, width, height, insulation, climate, glass }) {
    const volume = length * width * height;
    const base = (volume * INSULATION[insulation] * (glass ? 1.15 : 1)) / 1000;
    const kw = base * CLIMATE[climate];
    const size = Math.ceil(Number((kw * 2).toFixed(6))) / 2;
    return {
      results: [
        { label: 'Suggested heating capacity', value: `${num(size, 1)} kW` },
        { label: 'Estimated heat needed', value: `${num(kw)} kW` },
        { label: 'Room volume', value: `${num(volume, 1)} m³` },
        { label: 'Floor area', value: `${num(length * width, 1)} m²` },
      ],
      tables: [{
        caption: 'The same room in other climates', head: ['Climate', 'Heat needed'],
        rows: (['mild', 'cool', 'cold'] as const).map((c) => [CLIMATE_NAMES[c], `${num(base * CLIMATE[c])} kW`]),
      }],
      notes: ['Compare the rated output at low outdoor temperatures (2°C or -7°C), not just the headline 7°C figure. Have an installer confirm the size and location before you buy.'],
    };
  },
});
