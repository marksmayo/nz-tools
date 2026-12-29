import { addDays, diffDays, longDate, shortDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'pregnancy-due-date',
  category: 'health-fitness',
  title: 'Pregnancy due date calculator',
  summary: 'Work out your estimated due date, how many weeks pregnant you are and your trimester, from your last period, conception or IVF.',
  keywords: ['due date calculator nz', 'how many weeks pregnant am i', 'pregnancy calculator', 'ivf due date calculator'],
  inputs: {
    from: { type: 'select', label: 'Count from', options: { period: 'First day of last period', conception: 'Date of conception', ivf5: 'IVF transfer, 5 day embryo', ivf3: 'IVF transfer, 3 day embryo' }, default: 'period' },
    date: { type: 'date', label: 'That date', default: 'today' },
    cycle: { type: 'number', label: 'Usual cycle length', default: 28, min: 20, max: 45, integer: true, suffix: 'days', showIf: { field: 'from', in: ['period'] } },
    now: { type: 'date', label: 'Show progress on', default: 'today' },
  },
  how: [
    'From a last period, the due date is 280 days later, moved by the difference between your cycle and 28 days. From conception it is 266 days, and from an IVF transfer it is 266 days less the age of the embryo.',
    'Only about one baby in twenty arrives on the due date. Anything from 37 to 42 weeks is common. An early ultrasound scan is more accurate than any calculator, and your midwife will use that date.',
    'Trimesters are counted as up to 12 weeks and 6 days, 13 to 27 weeks, and 28 weeks on.',
  ],
  run({ from, date, cycle, now }) {
    const due = addDays(date, { period: 252 + cycle, conception: 266, ivf5: 261, ivf3: 263 }[from]);
    // A cycle over 28 days puts the counted start after the last period, so the first days count as 0.
    const days = Math.max(0, 280 - diffDays(now, due));
    if (now < date) throw new ToolError('The progress date is before the pregnancy starts. Check both dates.');
    if (days > 308) throw new ToolError('That is more than 44 weeks. Check the dates, and if you are pregnant and past your due date call your midwife now.');
    const start = addDays(due, -280);
    const row = (name: string, weeks: number) => [name, shortDate(addDays(start, weeks * 7))];
    return {
      results: [
        { label: 'Estimated due date', value: longDate(due) },
        { label: 'How far along', value: `${plural(Math.floor(days / 7), 'week')}, ${plural(days % 7, 'day')}` },
        { label: 'Trimester', value: days < 91 ? 'First' : days < 196 ? 'Second' : 'Third' },
        { label: 'Conception about', value: longDate(addDays(due, -266)) },
      ],
      tables: [{ caption: 'Dates to know', head: ['Stage', 'Date'], rows: [row('12 weeks', 12), row('20 weeks', 20), row('28 weeks, third trimester', 28), row('37 weeks', 37), row('40 weeks, due date', 40)] }],
      notes: [
        'Find a midwife as early as you can. Care is free for most people in New Zealand. Folic acid and avoiding alcohol and smoking help from the start.',
        'Call your midwife, or 111 in an emergency, for bleeding, severe pain, a bad headache, or if your baby moves less than usual. Healthline is on 0800 611 116.',
      ],
    };
  },
});
