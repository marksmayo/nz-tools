import { longDate } from '../../lib/dates';
import { pct } from '../../lib/format';
import { elongation, illumination, nextPhase, nzDate, nzStamp, nzTime } from '../../lib/outdoors';
import { defineTool } from '../../lib/types';

const MAIN = [['New moon', 0], ['First quarter', 90], ['Full moon', 180], ['Last quarter', 270]] as const;
const BETWEEN = ['Waxing crescent', 'Waxing gibbous', 'Waning gibbous', 'Waning crescent'];

export default defineTool({
  slug: 'moon-phase',
  category: 'outdoors',
  title: 'Moon phase calculator',
  summary: 'Find the phase of the moon on any date in New Zealand, how much is lit, and when the next full and new moons are.',
  keywords: ['moon phase tonight nz', 'next full moon nz', 'new moon date nz', 'moon calendar new zealand'],
  inputs: { date: { type: 'date', label: 'Date', default: 'today' } },
  how: [
    'The angle between the Moon and the Sun is worked out for 9 pm New Zealand time using the main terms of a standard astronomical formula (Meeus). New is 0 degrees and full is 180.',
    'The four named phases are shown on the New Zealand date they happen. Times are good to about a quarter of an hour, are shown to the nearest hour, and allow for daylight saving.',
  ],
  run({ date }) {
    const start = nzTime(date, 0);
    const evening = nzTime(date, 21);
    const next = MAIN.map(([name, angle]) => ({ name, at: nextPhase(start, angle) }));
    const today = next.find((p) => nzDate(p.at) === date);
    return {
      results: [
        { label: 'Phase', value: today ? today.name : BETWEEN[Math.floor(elongation(evening) / 90)] },
        { label: 'Lit up at 9 pm', value: pct(illumination(evening) * 100, 0) },
        { label: 'Next full moon', value: nzStamp(next[2].at) },
        { label: 'Next new moon', value: nzStamp(next[0].at) },
      ],
      tables: [{ caption: `Phases from ${longDate(date)}`, head: ['Phase', 'New Zealand time'], rows: [...next].sort((a, b) => a.at - b.at).map((p) => [p.name, nzStamp(p.at)]) }],
      notes: ['In the southern hemisphere the waxing moon is lit on the left and the waning moon on the right.'],
    };
  },
});
