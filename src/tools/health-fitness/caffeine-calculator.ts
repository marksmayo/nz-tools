import { clock, minutes } from '../../lib/dates';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'caffeine-calculator',
  category: 'health-fitness',
  title: 'Caffeine half-life calculator',
  summary: 'See how much caffeine from your coffee, tea or energy drinks is still in your body at bedtime, and how your day adds up.',
  keywords: ['caffeine half life calculator', 'how long does caffeine last', 'caffeine at bedtime', 'caffeine limit pregnancy nz'],
  inputs: {
    first: { type: 'number', label: 'Morning caffeine', default: 120, min: 0, max: 600, suffix: 'mg', help: 'Estimates: espresso 80 to 100, instant coffee 60 to 80, tea 50. Energy drinks show it on the can.' },
    firstAt: { type: 'time', label: 'Had at', default: '08:00' },
    second: { type: 'number', label: 'Later caffeine', default: 80, min: 0, max: 600, suffix: 'mg' },
    secondAt: { type: 'time', label: 'Later one had at', default: '14:00' },
    bed: { type: 'time', label: 'Bedtime', default: '22:30' },
    half: { type: 'number', label: 'Half-life', default: 5, min: 2, max: 20, suffix: 'hours', help: 'About 5 for most adults. Pregnancy can make it 10 or more, and smoking shortens it.' },
    pregnant: { type: 'checkbox', label: 'Pregnant or breastfeeding', default: false },
  },
  how: [
    'Half of the caffeine is cleared in each half-life. The amount left is the dose times one half, raised to the hours passed divided by the half-life. A bedtime earlier than the drink is taken as the next day.',
    'New Zealand health advice is to stay under about 400 mg a day for adults and under 200 mg a day in pregnancy or while breastfeeding. This tool is for adults: children and teenagers should have much less, and energy drinks are not recommended for them.',
    'People differ a lot. Some sleep badly with very little caffeine left.',
  ],
  sources: ['healthnz-caffeine'],
  run({ first, firstAt, second, secondAt, bed, half, pregnant }) {
    const doses = [{ mg: first, at: minutes(firstAt) }, { mg: second, at: minutes(secondAt) }].map((d) => ({ mg: d.mg, before: (minutes(bed) - d.at + 1440) % 1440 }));
    /** mg left h hours before bed (negative means after). */
    const left = (h: number) => doses.reduce((t, d) => t + (d.before / 60 >= h ? d.mg * 0.5 ** ((d.before / 60 - h) / half) : 0), 0);
    const total = first + second;
    const limit = pregnant ? 200 : 400;
    const hours = Array.from({ length: 25 }, (_, i) => 16 - i);
    return {
      results: [
        { label: 'Left at bedtime', value: `${num(left(0), 0)} mg` },
        { label: 'Caffeine for the day', value: `${num(total, 0)} mg` },
        { label: 'Daily guide', value: total < limit ? `Under ${limit} mg` : `At or over ${limit} mg` },
        { label: 'Left four hours after bedtime', value: `${num(left(-4), 0)} mg` },
      ],
      charts: [{ type: 'line', title: 'Caffeine in your body', labels: hours.map((h) => clock(minutes(bed) - h * 60)), xLabel: 'Time', unit: 'mg', series: [{ name: 'Caffeine', values: hours.map(left) }] }],
      notes: [...(pregnant && half < 10 ? ['Caffeine clears much more slowly in pregnancy. If you are pregnant, try a half-life of 10 hours or more: the amounts above will be too low.'] : []), 'Get help straight away for a racing or uneven heartbeat, chest pain or vomiting after caffeine: call 111, or the National Poisons Centre on 0800 764 766. Pure caffeine powder can kill.'],
    };
  },
});
