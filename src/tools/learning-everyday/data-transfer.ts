import { hm, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const UNITS = { mb: 'MB', gb: 'GB', tb: 'TB' } as const;
const MB = { mb: 1, gb: 1_000, tb: 1_000_000 } as const;
const SPEEDS: [string, number][] = [
  ['Slow copper or rural connection', 10], ['Typical 4G or VDSL', 40], ['Entry fibre', 100], ['Everyday fibre', 500], ['Fast fibre (Fibre Max)', 900], ['Hyperfibre 4', 4_000],
];
const time = (s: number) => (s < 1 ? 'Under 1 s' : s < 60 ? `${num(s, 0)} s` : s < 3_600 ? `${Math.floor(Math.round(s) / 60)} min ${Math.round(s) % 60} s` : hm(s / 60));

export default defineTool({
  slug: 'data-transfer',
  category: 'learning-everyday',
  title: 'Download time calculator',
  summary: 'See how long a game, movie or backup takes to download on your fibre, wireless or mobile speed, compared with other plans.',
  keywords: ['download time calculator', 'how long to download 100gb on fibre', 'mbps to download time', 'fibre max download speed nz'],
  inputs: {
    size: { type: 'number', label: 'File size', default: 80, min: 0.01, max: 100_000 },
    unit: { type: 'select', label: 'Unit', options: UNITS, default: 'gb' },
    speed: { type: 'number', label: 'Your speed', default: 500, min: 0.1, max: 10_000, suffix: 'Mbps', help: 'From a speed test. Use the upload speed for backups and video uploads.' },
    real: { type: 'number', label: 'Share of that speed you really get', default: 80, min: 5, max: 100, suffix: '%', help: 'Estimate. Wi-Fi, busy evenings and the server at the other end all slow it down.' },
  },
  how: [
    'File sizes are in bytes and internet speeds are in bits, and a byte is 8 bits. So the time is the size in megabytes x 8, divided by the megabits per second you really get.',
    '1 GB is counted as 1,000 MB. The speeds in the table are round examples, not offers. Plans and speeds differ by provider and address.',
  ],
  run({ size, unit, speed, real }) {
    const megabits = size * MB[unit] * 8;
    const mbps = (speed * real) / 100;
    return {
      results: [
        { label: 'Download time', value: time(megabits / mbps) },
        { label: 'At full speed', value: time(megabits / speed) },
        { label: 'Real speed', value: `${num(mbps / 8, 1)} MB a second` },
        { label: 'Downloaded in an hour', value: `${num((mbps / 8) * 3.6, 1)} GB` },
      ],
      tables: [{
        caption: `Time on other connections, at ${num(real)}% of their speed`, head: ['Connection', 'Speed', 'Time'],
        rows: SPEEDS.map(([n, s]) => [n, `${num(s)} Mbps`, time((megabits / s) * (100 / real))]),
      }],
    };
  },
});
