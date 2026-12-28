import { money, num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'airbnb-income',
  category: 'renting',
  title: 'Short-stay income calculator',
  summary: 'Compare Airbnb or Bookabach income after fees, cleaning and running costs with a normal weekly rent.',
  keywords: ['airbnb calculator nz', 'airbnb vs renting nz', 'bookabach income', 'short stay rental income'],
  inputs: {
    rate: { type: 'number', label: 'Nightly rate before GST', default: 200, min: 1, max: 100_000, prefix: '$' },
    occupancy: { type: 'number', label: 'Nights booked', default: 60, min: 0, max: 100, suffix: '% of the year' },
    stay: { type: 'number', label: 'Average stay', default: 3, min: 1, max: 365, suffix: 'nights' },
    cleaning: { type: 'number', label: 'Cleaning and laundry per stay', default: 90, min: 0, max: 10_000, prefix: '$', help: 'Your cost after any cleaning fee guests pay.' },
    fee: { type: 'number', label: 'Platform fee', default: 3, min: 0, max: 50, suffix: '%', help: 'An estimate to replace with the host fee on your account.' },
    costs: { type: 'number', label: 'Power, internet, supplies and extra insurance', default: 120, min: 0, max: 100_000, prefix: '$', suffix: 'a week' },
    gst: { type: 'checkbox', label: 'I am registered for GST', default: false },
    credit: { type: 'number', label: 'Flat-rate credit from the platform', default: 8.5, min: 0, max: 15, suffix: '%', help: 'An estimate to check with Inland Revenue. Platforms pass this on to hosts who are not registered for GST.', showIf: { field: 'gst', in: ['false'] } },
    rent: { type: 'number', label: 'Weekly rent from a long-term tenant', default: 600, min: 0, max: 100_000, prefix: '$' },
  },
  how: [
    'Income is nights booked x nightly rate, less the platform fee, cleaning for each stay and weekly running costs. Hosts not registered for GST get the flat-rate credit on bookings. Registered hosts claim back GST (3/23) on cleaning and running costs instead.',
    'All figures are before income tax. Rates, mortgage, wear and your own time are not included, and councils may charge higher rates or need consent. Joining GST can mean paying GST when you sell, so get advice from a tax agent.',
  ],
  sources: ['ird-gst'],
  run({ rate, occupancy, stay, cleaning, fee, costs, gst, credit, rent }) {
    const kept = gst ? 20 / 23 : 1;
    const perNight = rate * (1 - fee / 100 + (gst ? 0 : credit / 100)) - (cleaning * kept) / stay;
    const nights = (365 * occupancy) / 100;
    const running = costs * kept;
    const weekly = (share: number) => perNight * 7 * share - running;
    const net = weekly(occupancy / 100);
    const breakEven = ((rent + running) / (perNight * 7)) * 100;
    const steps = Array.from({ length: 11 }, (_, i) => i * 10);
    return {
      results: [
        { label: 'Short-stay income a week after costs', value: money(net) },
        { label: 'Compared with long-term rent', value: `${money(Math.abs(net - rent))} a week ${net >= rent ? 'more' : 'less'}` },
        { label: 'Nights booked a year', value: num(nights, 0) },
        { label: 'Bookings a year before costs', value: money(nights * rate, 0) },
        { label: 'Occupancy needed to match rent', value: perNight > 0 && breakEven <= 100 ? pct(breakEven, 0) : 'Cannot match it at this rate' },
      ],
      charts: [{
        type: 'line', title: 'Weekly income by occupancy', labels: steps.map((s) => `${s}%`), xLabel: 'Nights booked', format: 'money',
        series: [{ name: 'Short stay', values: steps.map((s) => weekly(s / 100)) }, { name: 'Long-term rent', values: steps.map(() => rent) }],
      }],
    };
  },
});
