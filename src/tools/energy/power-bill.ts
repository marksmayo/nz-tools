import { RATES } from '../../data/rates';
import { fixed, money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'power-bill',
  category: 'energy',
  title: 'Power bill calculator',
  summary: 'Check or predict your power bill from units used, daily charge, levy and GST, and see your true cost per kWh.',
  keywords: ['power bill calculator nz', 'electricity bill estimate', 'daily charge and GST on power'],
  inputs: {
    kwh: { type: 'number', label: 'Power used', default: 600, min: 1, max: 100_000, suffix: 'kWh' },
    days: { type: 'number', label: 'Days in the bill', default: 30, min: 1, max: 366, integer: true, suffix: 'days' },
    rate: { type: 'number', label: 'Unit rate', default: 28, min: 0, max: 200, suffix: 'c/kWh', help: 'Example rate. Copy yours from the bill.' },
    daily: { type: 'number', label: 'Daily charge', default: 200, min: 0, max: 2000, suffix: 'c a day', help: 'Example charge. Copy yours from the bill.' },
    levy: { type: 'number', label: 'Electricity Authority levy', default: 0.2, min: 0, max: 5, suffix: 'c/kWh', help: 'Estimate. Use 0 if your unit rate already includes it.' },
    gst: { type: 'checkbox', label: 'These prices already include GST', default: false },
  },
  how: [
    'Units used are multiplied by the unit rate and the levy, then the daily charge is added for every day in the billing period.',
    'GST is 15%. If your prices already include it, the GST inside the total is shown rather than added.',
  ],
  sources: ['ird-gst'],
  run({ kwh, days, rate, daily, levy, gst }) {
    const scale = gst ? 1 : 1 + RATES.gst;
    const units = (kwh * rate) / 100 * scale;
    const fixedCharge = (days * daily) / 100 * scale;
    const levies = (kwh * levy) / 100 * scale;
    const total = units + fixedCharge + levies;
    return {
      results: [
        { label: 'Total bill', value: money(total) },
        { label: 'GST in the bill', value: money(total * RATES.gst / (1 + RATES.gst)) },
        { label: 'All-in cost per unit', value: `${fixed((total / kwh) * 100, 1)}c/kWh` },
        { label: 'Cost a day', value: money(total / days) },
      ],
      tables: [{
        caption: 'What makes up the bill, including GST', head: ['Charge', 'Amount'],
        rows: [['Units', money(units)], ['Daily charge', money(fixedCharge)], ['Levy', money(levies)]],
      }],
      notes: ['Prompt payment discounts, metering fees and credits are not included.'],
    };
  },
});
