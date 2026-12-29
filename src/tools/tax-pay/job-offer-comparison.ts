import { money } from '../../lib/format';
import { takeHome } from '../../lib/tax';
import { employerContribution, kiwisaverField, loanField, payOptions } from '../../lib/tax-pay';
import { defineTool } from '../../lib/types';

const salary = { type: 'number', min: 1, max: 10_000_000, prefix: '$', suffix: 'a year' } as const;
const employer = { type: 'number', default: 3.5, min: 0, max: 30, suffix: '%', help: 'Enter 0 if it is counted inside the salary.' } as const;
const leave = { type: 'number', min: 0, max: 20, suffix: 'weeks', default: 4 } as const;
const hours = { type: 'number', min: 1, max: 100, suffix: 'hours', default: 40 } as const;
const commute = { type: 'number', min: 0, max: 2_000, prefix: '$', suffix: 'a week' } as const;

export default defineTool({
  slug: 'job-offer-comparison',
  category: 'tax-pay',
  title: 'Compare two job offers',
  summary: 'Compare two job offers on take-home pay, employer KiwiSaver, leave, hours and commuting costs, not just salary.',
  keywords: ['compare job offers nz', 'job offer calculator', 'salary comparison nz', 'should i change jobs'],
  inputs: {
    salaryA: { ...salary, label: 'Job A: salary', default: 80_000 },
    employerA: { ...employer, label: 'Job A: employer KiwiSaver on top' },
    leaveA: { ...leave, label: 'Job A: annual leave' },
    hoursA: { ...hours, label: 'Job A: hours a week' },
    commuteA: { ...commute, label: 'Job A: commuting and parking', default: 40 },
    salaryB: { ...salary, label: 'Job B: salary', default: 86_000 },
    employerB: { ...employer, label: 'Job B: employer KiwiSaver on top' },
    leaveB: { ...leave, label: 'Job B: annual leave' },
    hoursB: { ...hours, label: 'Job B: hours a week' },
    commuteB: { ...commute, label: 'Job B: commuting and parking', default: 90 },
    kiwisaver: { ...kiwisaverField, label: 'Your KiwiSaver contribution' },
    loan: loanField,
  },
  how: [
    'Yearly value is take-home pay, plus your own KiwiSaver contributions, plus the employer contribution after tax (ESCT), minus commuting costs in the weeks you work.',
    'Value per hour divides that by the hours you actually work once annual leave is taken out. That is where extra leave or a shorter week shows up. Public holidays are ignored because they are the same for both.',
    'Bonuses, health insurance, a company vehicle, flexible hours and job security are left out, and may matter more than the numbers.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'ird-esct', 'ird-kiwisaver', 'ird-student-loan'],
  run(v) {
    const value = (pay: number, employerPct: number, weeksOff: number, weekHours: number, travel: number) => {
      const t = takeHome(pay, payOptions(v.kiwisaver, v.loan));
      const boss = employerContribution(pay, employerPct / 100).net;
      const cost = travel * (52 - weeksOff);
      const total = t.net + t.kiwisaver + boss - cost;
      return { net: t.net, own: t.kiwisaver, boss, cost, total, hourly: total / (weekHours * (52 - weeksOff)) };
    };
    const a = value(v.salaryA, v.employerA, v.leaveA, v.hoursA, v.commuteA);
    const b = value(v.salaryB, v.employerB, v.leaveB, v.hoursB, v.commuteB);
    const pick = (x: number, y: number) => (Math.abs(x - y) < 0.005 ? 'About the same' : `Job ${x > y ? 'A' : 'B'}, by ${money(Math.abs(x - y))}`);
    return {
      results: [
        { label: 'Better on yearly value', value: pick(a.total, b.total) },
        { label: 'Better per hour worked', value: pick(a.hourly, b.hourly) },
        { label: 'Job A yearly value', value: money(a.total) },
        { label: 'Job B yearly value', value: money(b.total) },
      ],
      tables: [{
        caption: 'Side by side, per year',
        head: ['Item', 'Job A', 'Job B'],
        rows: ([['Take-home pay', 'net'], ['Your KiwiSaver', 'own'], ['Employer KiwiSaver after tax', 'boss'], ['Commuting', 'cost'], ['Yearly value', 'total'], ['Value per hour worked', 'hourly']] as const)
          .map(([name, k]) => [name, money(a[k]), money(b[k])]),
      }],
    };
  },
});
