import { fixed, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'snow-level',
  category: 'outdoors',
  title: 'Freezing level and temperature at altitude',
  summary: 'Estimate the temperature at a hut, pass or skifield from a known temperature lower down, plus the freezing and snow level.',
  keywords: ['freezing level calculator', 'snow level nz', 'temperature at altitude', 'lapse rate calculator'],
  inputs: {
    temp: { type: 'number', label: 'Known temperature', default: 8, min: -30, max: 40, suffix: '°C' },
    base: { type: 'number', label: 'Height where that was measured', default: 300, min: 0, max: 3800, suffix: 'm' },
    target: { type: 'number', label: 'Height you are going to', default: 1500, min: 0, max: 3800, suffix: 'm' },
    lapse: { type: 'number', label: 'Cooling with height', default: 6.5, min: 3, max: 10, suffix: '°C per 1000 m', help: '6.5 is the standard average. Damp cloudy air can be nearer 5 and dry windy air nearer 10.' },
    margin: { type: 'number', label: 'Snow falls below the freezing level by', default: 300, min: 0, max: 800, suffix: 'm', help: 'Estimate. Heavy snow can fall well below the freezing level.' },
  },
  how: [
    'Temperature is assumed to fall steadily with height at the rate you enter. The freezing level is where it reaches 0 °C.',
    'Snow usually keeps falling some way below the freezing level before it melts. 300 m is a common rule of thumb.',
  ],
  run({ temp, base, target, lapse, margin }) {
    const at = (h: number) => temp - ((h - base) / 1000) * lapse;
    const freezing = Math.max(0, base + (temp / lapse) * 1000);
    const steps = Array.from({ length: 9 }, (_, i) => i * 400);
    return {
      results: [
        { label: 'Temperature up there', value: `${fixed(at(target), 1)} °C` },
        { label: 'Freezing level', value: `${num(freezing, 0)} m` },
        { label: 'Snow possible down to', value: `${num(Math.max(0, freezing - margin), 0)} m` },
      ],
      charts: [{ type: 'line', title: 'Temperature by height', labels: steps.map((h) => num(h)), xLabel: 'Metres above sea level', series: [{ name: 'Temperature', values: steps.map(at) }], unit: '°C' }],
      notes: ['This ignores wind chill, fronts and temperature inversions, when valleys are colder than the tops. On clear winter nights it can be badly wrong.', 'Use the MetService mountain forecast and the NZ Avalanche Advisory for decisions. This tool says nothing about avalanche danger.'],
    };
  },
});
