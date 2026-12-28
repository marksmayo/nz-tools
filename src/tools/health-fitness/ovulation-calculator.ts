import { addDays, longDate, shortDate } from '../../lib/dates';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'ovulation-calculator',
  category: 'health-fitness',
  title: 'Ovulation and fertile window calculator',
  summary: 'Estimate your likely ovulation day and most fertile days over the next few cycles from your last period and cycle length.',
  keywords: ['ovulation calculator nz', 'fertile window calculator', 'when am i most fertile', 'next period date calculator'],
  inputs: {
    last: { type: 'date', label: 'First day of last period', default: 'today' },
    cycle: { type: 'number', label: 'Cycle length', default: 28, min: 20, max: 45, integer: true, suffix: 'days', help: 'From the first day of one period to the day before the next.' },
    luteal: { type: 'number', label: 'Days from ovulation to period', default: 14, min: 10, max: 16, integer: true, suffix: 'days', help: 'About 14 for most people. Leave it if you are not sure.' },
  },
  how: [
    'Ovulation is usually about 14 days before the next period, so it is estimated as cycle length less 14 days after your last period began. The fertile window is the five days before ovulation and the day itself, because sperm can live for several days.',
    'Cycles vary from month to month, even when they are usually regular. Ovulation test sticks give a better clue.',
    'Do not use this to avoid pregnancy. A date estimate is not reliable contraception. Your doctor, nurse or Sexual Wellbeing Aotearoa can explain methods that are.',
  ],
  run({ last, cycle, luteal }) {
    const day = (n: number) => addDays(last, n * cycle + cycle - luteal);
    return {
      results: [
        { label: 'Likely ovulation', value: longDate(day(0)) },
        { label: 'Fertile days', value: `${shortDate(addDays(day(0), -5))} to ${shortDate(day(0))}` },
        { label: 'Next period', value: longDate(addDays(last, cycle)) },
      ],
      tables: [{ caption: 'Next four cycles', head: ['Fertile from', 'Ovulation', 'Next period'], rows: [0, 1, 2, 3].map((n) => [shortDate(addDays(day(n), -5)), shortDate(day(n)), shortDate(addDays(last, (n + 1) * cycle))]) }],
      notes: [
        'See your doctor if you have been trying for 12 months, or 6 months if you are 35 or older, or if your periods are very irregular or have stopped.',
        ...(cycle < 24 || cycle > 38 ? ['Cycles this short or long can be normal, but it is worth mentioning to your doctor.'] : []),
      ],
    };
  },
});
