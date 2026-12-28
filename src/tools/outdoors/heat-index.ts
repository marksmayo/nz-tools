import { fixed } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

/** US National Weather Service method, in °F. */
function heatIndex(t: number, r: number): number {
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + r * 0.094);
  if ((simple + t) / 2 < 80) return simple;
  const full = -42.379 + 2.04901523 * t + 10.14333127 * r - 0.22475541 * t * r - 0.00683783 * t * t
    - 0.05481717 * r * r + 0.00122874 * t * t * r + 0.00085282 * t * r * r - 0.00000199 * t * t * r * r;
  if (r < 13 && t <= 112) return full - ((13 - r) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
  if (r > 85 && t <= 87) return full + ((r - 85) / 10) * ((87 - t) / 5);
  return full;
}
const celsius = (t: number, r: number) => ((heatIndex(t * 1.8 + 32, r) - 32) / 1.8);

export default defineTool({
  slug: 'heat-index',
  category: 'outdoors',
  title: 'Heat and humidity feels-like calculator',
  summary: 'See how hot it feels once humidity is counted, using the heat index, with the caution level for work and sport.',
  keywords: ['heat index calculator celsius', 'feels like temperature humidity', 'humidity feels like nz', 'heat stress calculator'],
  inputs: {
    temp: { type: 'number', label: 'Air temperature', default: 30, min: 20, max: 50, suffix: '°C', help: 'Measured in the shade.' },
    humidity: { type: 'number', label: 'Relative humidity', default: 70, min: 0, max: 100, suffix: '%' },
  },
  how: [
    'This is the US National Weather Service heat index, including its adjustments for very dry and very humid air, converted to Celsius.',
    'It assumes shade and a light breeze. Full sun can add up to about 8 °C.',
    'Levels follow the same service: caution from 27 °C, extreme caution from 32 °C, danger from 39 °C and extreme danger from 51 °C.',
  ],
  run({ temp, humidity }) {
    const hi = celsius(temp, humidity);
    if (hi > 60) throw new ToolError('This is hotter and more humid than the heat index was made for. Treat it as extreme danger, and check your two readings.');
    const level = hi >= 51 ? 'Extreme danger' : hi >= 39 ? 'Danger' : hi >= 32 ? 'Extreme caution' : hi >= 27 ? 'Caution' : 'Low';
    const steps = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].filter((r) => celsius(temp, r) <= 60);
    return {
      results: [
        { label: 'Feels like', value: `${fixed(hi, 1)} °C` },
        { label: 'Heat stress level', value: level },
        { label: 'In full sun, up to', value: `${fixed(hi + 8, 1)} °C` },
      ],
      charts: [{ type: 'line', title: `Feels-like temperature at ${temp} °C`, labels: steps.map(String), xLabel: 'Relative humidity (%)', series: [{ name: 'Feels like', values: steps.map((r) => celsius(temp, r)) }], unit: '°C' }],
      notes: ['Hard work, heavy clothing, age, pregnancy, illness and some medicines raise the risk and are not counted here.', 'Confusion, collapse or hot skin can mean heatstroke. Call 111 and cool the person straight away.'],
    };
  },
});
