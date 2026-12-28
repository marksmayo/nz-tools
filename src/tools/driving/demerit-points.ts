import { addMonths, isIsoDate, longDate, shortDate } from '../../lib/dates';
import { num, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'demerit-points',
  category: 'driving',
  title: 'Demerit points tracker',
  summary: 'Add up your active demerit points over two years, see when each lot drops off and how close you are to losing your licence.',
  keywords: ['demerit points nz', 'when do demerit points expire nz', '100 demerit points suspension'],
  inputs: {
    offences: { type: 'textarea', label: 'Offences, one per line', default: '2026-02-14 35\n2026-08-02 20', help: 'Write the offence date then the points, like 2026-02-14 35.' },
    date: { type: 'date', label: 'Count as at', default: 'today' },
  },
  how: ['Points stay active for two years from the date of the offence, not the date the notice arrived.', 'Reaching 100 or more active points in any two-year period brings a three-month licence suspension once the suspension notice is served.'],
  sources: ['nzta-demerits'],
  run({ offences, date }) {
    const list = offences.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const [when, points, ...rest] = line.split(/\s+/);
      if (!isIsoDate(when) || !/^\d{1,3}$/.test(points) || rest.length > 0) {
        throw new ToolError(`Could not read "${line}". Write a date and the points, like 2026-02-14 35.`);
      }
      if (when > date) throw new ToolError(`The offence on ${shortDate(when)} is after the date you are counting to.`);
      return { when, points: Number(points), ends: addMonths(when, 24) };
    }).sort((a, b) => a.when.localeCompare(b.when));
    const active = list.filter((o) => o.ends > date);
    const total = active.reduce((t, o) => t + o.points, 0);
    return {
      results: [
        { label: 'Active points', value: num(total) },
        { label: 'Status', value: total >= 100 ? 'At 100 or more: three-month suspension' : `${plural(100 - total, 'point')} from suspension` },
        { label: 'Next points drop off', value: active.length > 0 ? longDate(active[0].ends) : 'No active points' },
        { label: 'Expired points', value: num(list.reduce((t, o) => t + o.points, 0) - total) },
      ],
      tables: [{ caption: 'Your offences', head: ['Offence date', 'Points', 'Active until'], rows: list.map((o) => [shortDate(o.when), num(o.points), shortDate(o.ends)]) }],
      notes: ['This is a guide only. Points are cleared after a suspension for them, which this does not track. Order your official record from NZTA if your licence is at risk.'],
    };
  },
});
