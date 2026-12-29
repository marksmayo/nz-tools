import { fixed } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const chill = (t: number, v: number) => 13.12 + 0.6215 * t - 11.37 * v ** 0.16 + 0.3965 * t * v ** 0.16;

export default defineTool({
  slug: 'wind-chill',
  category: 'outdoors',
  title: 'Wind chill calculator',
  summary: 'Find the wind chill or feels-like temperature from air temperature and wind speed, and how it drops as the wind picks up.',
  keywords: ['wind chill calculator', 'feels like temperature nz', 'wind chill tramping', 'wind chill km/h'],
  inputs: {
    temp: { type: 'number', label: 'Air temperature', default: 5, min: -50, max: 10, suffix: '°C', help: 'The formula only works at 10 °C or colder.' },
    wind: { type: 'number', label: 'Wind speed', default: 40, min: 0, max: 200, suffix: 'km/h', help: 'Use the average wind, not gusts. Ridges and tops are often much windier than the valley.' },
  },
  how: [
    'This is the wind chill index adopted in North America in 2001: 13.12 + 0.6215T - 11.37V^0.16 + 0.3965TV^0.16, with T in °C and V in km/h measured 10 m above open ground.',
    'It describes heat loss from bare, dry skin on an adult who is walking. Wet clothes make you lose heat much faster than this suggests.',
  ],
  run({ temp, wind }) {
    if (wind < 5) throw new ToolError('Wind chill needs a wind of at least 5 km/h. In lighter wind it feels about the same as the air temperature.');
    const w = chill(temp, wind);
    const winds = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    // Frostbite times are from Environment Canada's wind chill chart.
    const risk = w <= -48 ? 'Bare skin can freeze in 2 to 5 minutes'
      : w <= -40 ? 'Bare skin can freeze in 5 to 10 minutes'
      : w <= -28 ? 'Bare skin can freeze in 10 to 30 minutes'
      : w <= -10 ? 'Very cold: high risk of hypothermia without full cover'
      : w <= 0 ? 'Cold: wear windproof layers, hat and gloves' : 'Cool: keep a windproof layer handy';
    return {
      results: [
        { label: 'Feels like', value: `${fixed(w, 1)} °C` },
        { label: 'Colder than the air by', value: `${fixed(temp - w, 1)} °C` },
        { label: 'What it means', value: risk },
      ],
      charts: [{ type: 'line', title: `Feels-like temperature at ${temp} °C`, labels: winds.map(String), xLabel: 'Wind speed (km/h)', series: [{ name: 'Feels like', values: winds.map((v) => chill(temp, v)) }], unit: '°C' }],
      notes: ['Rain, sweat, tiredness and hunger are not counted, and hypothermia is common in New Zealand well above freezing when people are wet.', 'Shivering, clumsiness or confusion are warning signs. Get the person sheltered, dry and warm, and call 111.'],
    };
  },
});
