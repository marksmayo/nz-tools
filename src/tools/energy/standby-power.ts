import { dollars, POWER_PRICE } from '../../lib/energy';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const DEVICES = {
  tv: ['Television', 1], soundbar: ['Soundbar or stereo', 4], console: ['Games console in instant-on mode', 11], decoder: ['TV decoder or streaming box', 6],
  router: ['Wi-Fi router', 9], computer: ['Computer asleep', 3], printer: ['Printer', 4], microwave: ['Microwave clock', 2], speaker: ['Smart speaker', 2], heatpump: ['Heat pump on standby', 4],
} as const;
type Device = keyof typeof DEVICES;
const options = Object.fromEntries(Object.entries(DEVICES).map(([k, [n, w]]) => [k, `${n} (${w} W)`])) as Record<Device, string>;

export default defineTool({
  slug: 'standby-power',
  category: 'energy',
  title: 'Standby power cost calculator',
  summary: 'Add up what TVs, consoles, routers and other devices cost while sitting on standby, and what switching off saves.',
  keywords: ['standby power cost nz', 'vampire power', 'cost of leaving appliances on standby'],
  inputs: {
    devices: { type: 'multi', label: 'Always plugged in', options, default: ['tv', 'soundbar', 'console', 'router', 'microwave'], help: 'Typical standby draw. A cheap plug-in meter will measure yours.' },
    extra: { type: 'number', label: 'Anything else', default: 0, min: 0, max: 5000, suffix: 'W' },
    hours: { type: 'number', label: 'Time on standby', default: 20, min: 0, max: 24, suffix: 'hours a day' },
    price: POWER_PRICE,
  },
  how: ['Standby watts are added up and multiplied by the hours a day and 365 days. One watt left on all year uses 8.76 kWh.', 'The draws listed are typical estimates and vary widely by age and settings.'],
  sources: ['eeca'],
  run({ devices, extra, hours, price }) {
    const year = (w: number) => dollars((w * hours * 365) / 1000, price);
    const watts = devices.reduce((t, d) => t + DEVICES[d][1], extra);
    return {
      results: [
        { label: 'Standby cost a year', value: money(year(watts)) },
        { label: 'Standby load', value: `${num(watts, 1)} W` },
        { label: 'Energy a year', value: `${num((watts * hours * 365) / 1000, 0)} kWh` },
        { label: 'Each watt costs', value: `${money(year(1))} a year` },
      ],
      tables: [{ caption: 'Cost by device', head: ['Device', 'Cost a year'], rows: [...devices.map((d) => [DEVICES[d][0], money(year(DEVICES[d][1]))]), ['Anything else', money(year(extra))]] }],
      notes: ['Leave routers and medical, alarm or phone equipment on. Let a heat pump finish its cycle before turning it off at the wall.'],
    };
  },
});
