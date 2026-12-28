import { RATES } from '../../data/rates';
import { energyCost, EV_USE, HOME_POWER, payback, PETROL_PRICE } from '../../lib/driving';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'ev-payback',
  category: 'driving',
  title: 'EV payback period calculator',
  summary: 'See how many years an EV takes to repay its higher price through cheaper energy and servicing, after RUC and insurance.',
  keywords: ['ev payback calculator nz', 'is it worth buying an ev nz', 'ev price premium savings'],
  inputs: {
    premium: { type: 'number', label: 'Extra price of the EV', default: 8000, min: 0, max: 300_000, prefix: '$', help: 'EV price, plus a home charger, minus the petrol car you would buy instead.' },
    km: { type: 'number', label: 'Distance a year', default: 14_000, min: 0, max: 500_000, suffix: 'km' },
    litres: { type: 'number', label: 'Petrol car fuel use', default: 8, min: 1, max: 40, suffix: 'L/100 km' },
    petrol: PETROL_PRICE,
    kwh: EV_USE,
    power: { ...HOME_POWER, label: 'Average charging price' },
    service: { type: 'number', label: 'Servicing saved a year', default: 250, min: 0, max: 10_000, prefix: '$', help: 'Estimate.' },
    extra: { type: 'number', label: 'Extra insurance and rego a year', default: 150, min: 0, max: 10_000, prefix: '$', help: 'Estimate. Get quotes for both cars.' },
    years: { type: 'number', label: 'Years you will keep it', default: 10, min: 1, max: 25, integer: true, suffix: 'years' },
  },
  how: [`Yearly saving is petrol, less power and road user charges of $${RATES.ruc.light} per 1,000 km, plus cheaper servicing, less extra insurance and rego.`, 'The extra price divided by the yearly saving is the payback. Finance costs and any difference in resale value are left out.'],
  sources: ['nzta-ruc'],
  run({ premium, km, litres, petrol, kwh, power, service, extra, years }) {
    const fuel = energyCost(km, litres, petrol);
    const electric = energyCost(km, kwh, power / 100);
    const ruc = (km * RATES.ruc.light) / 1000;
    const saving = fuel - electric - ruc + service - extra;
    const labels = Array.from({ length: years + 1 }, (_, i) => String(i));
    return {
      results: [
        { label: 'Payback time', value: payback(premium, saving) },
        { label: 'Saving a year', value: money(saving, 0) },
        { label: 'Ahead after your chosen years', value: money(saving * years - premium, 0) },
        { label: 'Petrol avoided a year', value: money(fuel, 0) },
        { label: 'Power and RUC a year', value: money(electric + ruc, 0) },
      ],
      charts: [{ type: 'line', title: 'Net position by year', labels, xLabel: 'Years', format: 'money', series: [{ name: 'EV compared with petrol', values: labels.map((_, i) => saving * i - premium) }] }],
    };
  },
});
