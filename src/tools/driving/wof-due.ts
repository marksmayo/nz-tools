import { addMonths, diffDays, longDate, shortDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const PHASE1 = '2026-11-01';
const PHASE2 = '2027-11-01';

/** Months until the next WoF for an inspection passed on a given day. */
function interval(first: string, passed: string, isNew: boolean): number {
  if (isNew) return passed >= PHASE1 ? 48 : 36;
  if (passed < PHASE1) return first >= '2000-01-01' ? 12 : 6;
  const eligible = first >= '2019-11-01' || (first >= '2013-11-01' && passed >= PHASE2);
  return eligible && passed < addMonths(first, 14 * 12) ? 24 : 12;
}

export default defineTool({
  slug: 'wof-due',
  category: 'driving',
  title: 'When is my next WoF due?',
  summary: 'Find how long your next Warrant of Fitness will last under the rules from 1 November 2026, and the date it runs out.',
  keywords: ['when is my wof due', 'wof rules 2026', 'two year wof nz', 'how often do I need a wof'],
  inputs: {
    first: { type: 'date', label: 'First registered anywhere', default: '2018-05-10', help: 'For an import, the overseas date counts. It is on the registration papers.' },
    passed: { type: 'date', label: 'Date of the WoF inspection', default: '2026-11-20', help: 'The last one you passed, or one you plan.' },
    isNew: { type: 'checkbox', label: 'This is the first WoF of a brand new vehicle', default: false },
    date: { type: 'date', label: 'Today', default: 'today' },
  },
  how: [
    'From 1 November 2026, vehicles first registered on or after 1 November 2019 get two-year WoFs. Vehicles first registered from 1 November 2013 to 31 October 2019 join them on 1 November 2027. Vehicles over 14 years old need one every year.',
    'Before that, vehicles registered from 2000 on needed a WoF every year and older ones every six months. A brand new vehicle now gets four years before its second WoF, up from three.',
    'A new interval starts at the next inspection. The expiry date on a WoF you already hold does not change.',
  ],
  sources: ['nzta-wof'],
  run({ first, passed, isNew, date }) {
    if (passed < first) throw new ToolError('The inspection date must be on or after the date the vehicle was first registered.');
    if (isNew && passed > addMonths(first, 12)) throw new ToolError('A brand new vehicle gets its first WoF when it is first registered. Check the two dates, or untick the brand new box.');
    const months = interval(first, passed, isNew);
    const due = addMonths(passed, months);
    const days = diffDays(date, due);
    const after = interval(first, due, false);
    return {
      results: [
        { label: 'Next WoF due', value: longDate(due) },
        { label: 'This WoF lasts', value: plural(months, 'month') },
        { label: 'Time left', value: days >= 0 ? plural(days, 'day') : `Expired ${plural(-days, 'day')} ago` },
        { label: 'The one after that', value: `${plural(after, 'month')}, to ${shortDate(addMonths(due, after))}` },
      ],
      notes: ['Always go by the date on your windscreen label or online record. The vehicle must be safe between checks, however long the WoF lasts.', 'For ordinary light vehicles. Rental, taxi, ride-share and heavy vehicles need a Certificate of Fitness instead, and vintage vehicles have their own rules.'],
    };
  },
});
