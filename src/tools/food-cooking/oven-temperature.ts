import { toF } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const FROM = { c: 'Celsius, conventional', fan: 'Celsius, fan bake', f: 'Fahrenheit', gas: 'Gas mark' } as const;
/** Gas mark -> conventional Celsius, from the usual cookbook table. */
const GAS: [string, number][] = [
  ['1/4', 110], ['1/2', 120], ['1', 140], ['2', 150], ['3', 160], ['4', 180], ['5', 190], ['6', 200], ['7', 220], ['8', 230], ['9', 240],
];
const describe = (c: number) => (c < 150 ? 'Slow' : c < 175 ? 'Moderately slow' : c < 200 ? 'Moderate' : c < 230 ? 'Hot' : 'Very hot');
const FAN_DROP = 20;

export default defineTool({
  slug: 'oven-temperature',
  category: 'food-cooking',
  title: 'Oven temperature converter',
  summary: 'Convert oven temperatures between Celsius, fan bake, Fahrenheit and gas mark, with a full chart to stick on the fridge.',
  keywords: ['350 f to celsius oven', 'fan bake conversion', 'gas mark to celsius', 'oven temperature chart nz'],
  inputs: {
    from: { type: 'select', label: 'Recipe temperature is in', options: FROM, default: 'f' },
    temp: { type: 'number', label: 'Temperature', default: 350, min: 0.25, max: 600, help: 'For gas mark, enter 0.25, 0.5 or a whole number from 1 to 9.' },
  },
  how: [
    'Celsius is (Fahrenheit - 32) x 5/9, shown to the nearest 5 degrees because oven dials are no finer than that.',
    'Fan bake is set 20 degrees lower than conventional bake, the usual rule of thumb. Check your oven manual, because some ovens adjust the fan setting for you.',
    'Gas marks follow the standard cookbook table.',
  ],
  run({ from, temp }) {
    let exact: number;
    if (from === 'gas') {
      const row = GAS.find(([mark]) => (mark === '1/4' ? 0.25 : mark === '1/2' ? 0.5 : Number(mark)) === temp);
      if (!row) throw new ToolError('Gas marks are 0.25, 0.5 or a whole number from 1 to 9.');
      exact = row[1];
    } else exact = from === 'c' ? temp : from === 'fan' ? temp + FAN_DROP : ((temp - 32) * 5) / 9;
    if (exact < 50 || exact > 300) throw new ToolError('That is outside the range of a home oven (50 to 300°C). Check the temperature and its unit.');
    const c = Math.round(exact / 5) * 5;
    const gas = GAS.reduce((best, row) => (Math.abs(row[1] - exact) < Math.abs(best[1] - exact) ? row : best));
    return {
      results: [
        { label: 'Conventional bake', value: `${c}°C` },
        { label: 'Fan bake', value: `${c - FAN_DROP}°C` },
        { label: 'Fahrenheit', value: `${num(Math.round(toF(exact) / 5) * 5)}°F` },
        { label: 'Nearest gas mark', value: gas[0] },
        { label: 'Called', value: `${describe(c)} oven` },
      ],
      tables: [{
        caption: 'Oven temperature chart', head: ['Conventional', 'Fan bake', 'Fahrenheit', 'Gas mark', 'Description'],
        rows: GAS.map(([mark, t]) => [`${t}°C`, `${t - FAN_DROP}°C`, `${Math.round(toF(t) / 25) * 25}°F`, mark, describe(t)]),
      }],
    };
  },
});
