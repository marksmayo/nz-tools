import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const UNITS = { c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin' } as const;
const toF = (c: number) => (c * 9) / 5 + 32;
const POINTS: [string, number][] = [
  ['Water freezes', 0], ['Fridge, at most', 5], ['Healthy Homes living room', 18], ['Warm summer day', 25], ['Body temperature', 37], ['Water boils at sea level', 100],
];

export default defineTool({
  slug: 'temperature-converter',
  category: 'learning-everyday',
  title: 'Temperature converter',
  summary: 'Convert Celsius, Fahrenheit and Kelvin exactly, for weather, science homework and overseas forecasts.',
  keywords: ['celsius to fahrenheit', 'fahrenheit to celsius nz', 'kelvin to celsius', 'temperature conversion'],
  inputs: {
    value: { type: 'number', label: 'Temperature', default: 72, min: -1_000, max: 1_000_000 },
    unit: { type: 'select', label: 'Unit', options: UNITS, default: 'f' },
  },
  how: [
    'Fahrenheit is Celsius x 9/5 + 32. Kelvin is Celsius + 273.15. A handy shortcut for weather: take 30 off the Fahrenheit figure and halve it.',
    'For cooking, use the oven temperature converter, which also covers fan bake and gas marks.',
  ],
  run({ value, unit }) {
    const c = unit === 'c' ? value : unit === 'f' ? ((value - 32) * 5) / 9 : value - 273.15;
    if (c < -273.15) throw new ToolError('Nothing can be colder than absolute zero, -273.15°C. Enter a higher temperature.');
    return {
      results: [
        { label: unit === 'c' ? 'Fahrenheit' : 'Celsius', value: unit === 'c' ? `${num(toF(c))}°F` : `${num(c)}°C` },
        unit === 'k' ? { label: 'Fahrenheit', value: `${num(toF(c))}°F` } : { label: 'Kelvin', value: `${num(c + 273.15)} K` },
      ],
      tables: [{ caption: 'Handy temperatures', head: ['', 'Celsius', 'Fahrenheit'], rows: POINTS.map(([n, t]) => [n, `${t}°C`, `${num(toF(t))}°F`]) }],
    };
  },
});
