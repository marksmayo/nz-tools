import { addDays, longDate } from '../../lib/dates';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'tyre-replacement',
  category: 'driving',
  title: 'Tyre wear and replacement date',
  summary: 'Predict how many kilometres and months your tyres have left before the 1.5 mm legal tread limit, from their wear so far.',
  keywords: ['tyre tread depth nz', 'when to replace tyres', '1.5mm tread legal limit wof'],
  inputs: {
    fresh: { type: 'number', label: 'Tread when new', default: 8, min: 2, max: 25, suffix: 'mm', help: 'Most new car tyres have 7 to 8 mm.' },
    now: { type: 'number', label: 'Tread now', default: 5, min: 0, max: 25, suffix: 'mm', help: 'Measure the most worn part of the main grooves.' },
    done: { type: 'number', label: 'Distance on these tyres', default: 24_000, min: 1, max: 300_000, suffix: 'km' },
    week: { type: 'number', label: 'Distance you drive', default: 220, min: 1, max: 20_000, suffix: 'km a week' },
    limit: { type: 'number', label: 'Replace at', default: 1.5, min: 1.5, max: 5, suffix: 'mm', help: '1.5 mm is the legal minimum. Many tyre shops suggest 3 mm for wet grip.' },
    date: { type: 'date', label: 'Date measured', default: 'today' },
  },
  how: ['The tread worn so far divided by the distance driven gives your wear rate. The tread left above your limit is divided by that rate.', 'The legal minimum is 1.5 mm across the main tread. Wear is assumed to stay steady.'],
  sources: ['nzta-roadcode'],
  run({ fresh, now, done, week, limit, date }) {
    if (now >= fresh) throw new ToolError('The tread now must be less than when the tyres were new.');
    const perKm = (fresh - now) / done;
    const left = Math.max(0, now - limit) / perKm;
    const labels = Array.from({ length: 7 }, (_, i) => i * 10_000);
    return {
      results: [
        { label: 'Replace by', value: left > 0 ? longDate(addDays(date, Math.floor((left / week) * 7))) : 'Now' },
        { label: 'Distance left', value: `${num(left, 0)} km` },
        { label: 'Wear rate', value: `${num(perKm * 10_000)} mm per 10,000 km` },
        { label: 'Total life of the set', value: `${num(done + left, 0)} km` },
      ],
      charts: [{ type: 'line', title: 'Tread by distance', labels: labels.map((k) => num(k)), xLabel: 'Kilometres since new', unit: 'mm', series: [{ name: 'Tread depth', values: labels.map((k) => Math.max(0, fresh - perKm * k)) }, { name: 'Replace at', values: labels.map(() => limit) }] }],
      notes: ['Rubber also ages. Have tyres older than about six years checked for cracks even if the tread is fine.'],
    };
  },
});
