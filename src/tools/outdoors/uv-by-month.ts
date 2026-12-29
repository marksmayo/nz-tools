import { MONTHS, ymd } from '../../lib/dates';
import { fixed } from '../../lib/format';
import { noonElevation } from '../../lib/sun';
import { defineTool } from '../../lib/types';
import { town, TOWN_OPTIONS } from '../../data/towns';

export default defineTool({
  slug: 'uv-by-month',
  category: 'outdoors',
  title: 'Typical UV index by month',
  summary: 'See the clear-sky peak UV index for your town in every month of the year, and which months you need sun protection.',
  keywords: ['uv index by month nz', 'uv index auckland december', 'when is uv highest nz', 'uv levels winter nz'],
  inputs: {
    town: { type: 'select', label: 'Town or city', options: TOWN_OPTIONS, default: 'auckland' },
    month: { type: 'select', label: 'Month', options: { m1: 'January', m2: 'February', m3: 'March', m4: 'April', m5: 'May', m6: 'June', m7: 'July', m8: 'August', m9: 'September', m10: 'October', m11: 'November', m12: 'December' }, default: 'm1' },
    ozone: { type: 'number', label: 'Ozone', default: 290, min: 200, max: 450, suffix: 'Dobson units', help: 'Estimate of a yearly average. Lower ozone means higher UV. It is often lower in late summer and higher in spring.' },
  },
  how: [
    'This is a calculation, not a measurement. It takes the height of the midday sun on the 21st of the month and applies a published clear-sky formula (Madronich, 2007): 12.5 x cos(sun angle from overhead)^2.42 x (ozone / 300)^-1.23.',
    'It leaves out cloud, altitude, reflection from snow and water, and the Sun being about 3% closer in January. Measured peaks can be a point or two either side. The level goes by the nearest whole number, the way forecasts show it.',
  ],
  sources: ['niwa'],
  run({ town: id, month, ozone }) {
    const place = town(id);
    const uv = MONTHS.map((_, i) => 12.5 * Math.sin((noonElevation(ymd(2026, i + 1, 21), place.lat) * Math.PI) / 180) ** 2.42 * (ozone / 300) ** -1.23);
    // The index is reported as a whole number, so 10.6 is 11 and extreme.
    const value = uv[Number(month.slice(1)) - 1];
    const whole = Math.round(value);
    const level = whole >= 11 ? 'Extreme' : whole >= 8 ? 'Very high' : whole >= 6 ? 'High' : whole >= 3 ? 'Moderate' : 'Low';
    const need = MONTHS.filter((_, i) => Math.round(uv[i]) >= 3);
    return {
      results: [
        { label: 'Clear-sky peak UV index', value: fixed(value, 1) },
        { label: 'Level', value: level },
        { label: 'Months at 3 or more', value: String(need.length) },
        { label: 'Highest month', value: MONTHS[uv.indexOf(Math.max(...uv))] },
      ],
      charts: [{ type: 'bar', title: `Clear-sky peak UV index in ${place.name}`, labels: MONTHS.map((m) => m.slice(0, 3)), series: [{ name: 'UV index', values: uv.map((v) => Math.round(v * 10) / 10) }] }],
      notes: ['Protect your skin whenever the UV index is 3 or more. From September to April that is most days in New Zealand, even when it is cool or cloudy.', 'Snow at altitude can make winter UV high enough to burn. Check today’s forecast rather than relying on this average.'],
    };
  },
});
