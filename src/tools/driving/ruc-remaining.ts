import { RATES } from '../../data/rates';
import { addDays, longDate } from '../../lib/dates';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'ruc-remaining',
  category: 'driving',
  title: 'When do I need more RUC?',
  summary: 'See how many kilometres are left on your road user charges licence and the date you are likely to run out.',
  keywords: ['ruc remaining km', 'when does my ruc run out', 'ruc licence expired odometer'],
  inputs: {
    odometer: { type: 'number', label: 'Odometer now', default: 61_250, min: 0, max: 3_000_000, integer: true, suffix: 'km' },
    end: { type: 'number', label: 'RUC licence ends at', default: 63_000, min: 0, max: 3_000_000, integer: true, suffix: 'km', help: 'The higher number on your RUC licence.' },
    week: { type: 'number', label: 'Distance you drive', default: 220, min: 1, max: 20_000, suffix: 'km a week' },
    date: { type: 'date', label: 'Date of the odometer reading', default: 'today' },
    type: { type: 'select', label: 'Vehicle', options: { light: 'Diesel or electric, 3.5 tonnes or less', plugin: 'Petrol plug-in hybrid' }, default: 'light' },
  },
  how: ['The odometer reading is taken from the end of your licence to get the kilometres left. Dividing by your weekly driving gives the date they run out.', `Topping up costs $${RATES.ruc.light} per 1,000 km for light diesel and electric vehicles, or $${RATES.ruc.petrolPlugIn} for petrol plug-in hybrids, plus a transaction fee.`],
  sources: ['nzta-ruc'],
  run({ odometer, end, week, date, type }) {
    const left = end - odometer;
    const perKm = (type === 'light' ? RATES.ruc.light : RATES.ruc.petrolPlugIn) / 1000;
    if (left <= 0) {
      const units = Math.max(1, Math.ceil(-left / 1000));
      return {
        results: [
          { label: 'RUC left', value: left === 0 ? 'None: buy more before driving' : `Overdue by ${num(-left)} km` },
          { label: 'Units needed to catch up', value: `${num(units)} x 1,000 km` },
          { label: 'Cost to catch up', value: `${money(units * 1000 * perKm)} plus fees` },
        ],
        notes: ['Buy RUC straight away. You can be fined and charged penalties for unpaid distance.'],
      };
    }
    return {
      results: [
        { label: 'RUC left', value: `${num(left)} km` },
        { label: 'Likely to run out', value: longDate(addDays(date, Math.floor((left / week) * 7))) },
        { label: 'Weeks left', value: num(left / week, 1) },
        { label: 'RUC used a month', value: money((week * 52 * perKm) / 12) },
      ],
      notes: ['Buy a new licence a week or two early. It starts from where the current one ends, so you lose nothing.'],
    };
  },
});
