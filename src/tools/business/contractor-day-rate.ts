import { RATES } from '../../data/rates';
import { AVERAGE_WORK_LEVY } from '../../lib/business';
import { money, num } from '../../lib/format';
import { grossFromNet } from '../../lib/tax';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'contractor-day-rate',
  category: 'business',
  title: 'Freelance hourly rate calculator',
  summary: 'Start from the take-home pay you want and get the hourly and day rate to charge after tax, ACC, costs and unbilled time.',
  keywords: ['freelance rate calculator nz', 'contractor hourly rate', 'how much should I charge per hour', 'charge out rate'],
  inputs: {
    net: { type: 'number', label: 'Take-home pay you want a year', default: 75_000, min: 1, max: 2_000_000, prefix: '$', help: 'After income tax and ACC.' },
    expenses: { type: 'number', label: 'Business costs a year', default: 8_000, min: 0, max: 10_000_000, prefix: '$', help: 'Before GST. Insurance, software, tools, vehicle and accountant.' },
    levy: { type: 'number', label: 'ACC work levies per $100', default: AVERAGE_WORK_LEVY, min: 0, max: 20, prefix: '$', help: 'Average for 2026/27. Yours depends on your industry.' },
    off: { type: 'number', label: 'Weeks off a year', default: 7, min: 0, max: 51, suffix: 'weeks', help: 'Holidays, public holidays, sickness and quiet weeks.' },
    billable: { type: 'number', label: 'Hours you can bill in a week', default: 25, min: 1, max: 80, suffix: 'hours', help: 'Quoting, admin and marketing usually take a third of the week or more.' },
  },
  how: [
    'Your take-home target is turned into the profit needed before 2026/27 income tax and the 1.75% earners’ levy. Work levies and business costs are added, then the total is spread over the hours you can bill.',
    'The profit is treated as your only income. KiwiSaver, student loans and the ACC minimum for full-time self-employed people earning under $50,501 are not included.',
  ],
  sources: ['ird-tax-rates', 'ird-acc', 'acc-levies'],
  run({ net, expenses, levy, off, billable }) {
    const profit = grossFromNet(net);
    const bill = profit + (Math.min(profit, RATES.acc.maxEarnings) * levy) / 100 + expenses;
    const weeks = 52 - off;
    const rate = bill / weeks / billable;
    const hours = [10, 15, 20, 25, 30, 35, 40];
    return {
      results: [
        { label: 'Hourly rate, plus GST', value: money(rate) },
        { label: 'Hourly rate, including GST', value: money(rate * (1 + RATES.gst)) },
        { label: 'Rate for an 8 hour day, plus GST', value: money(rate * 8) },
        { label: 'Amount to bill a year', value: money(bill, 0) },
        { label: 'Billable hours a year', value: num(weeks * billable, 0) },
      ],
      charts: [{
        type: 'bar', title: 'Hourly rate needed by hours billed', labels: hours.map(String), xLabel: 'Billable hours a week', format: 'money',
        series: [{ name: 'Hourly rate plus GST', values: hours.map((h) => bill / weeks / h) }],
      }],
    };
  },
});
