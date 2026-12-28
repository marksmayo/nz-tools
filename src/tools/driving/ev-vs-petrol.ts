import { RATES } from '../../data/rates';
import { energyCost, EV_USE, HOME_POWER, PETROL_PRICE } from '../../lib/driving';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'ev-vs-petrol',
  category: 'driving',
  title: 'EV or petrol running cost',
  summary: 'Compare the cost per 100 km and per year of an electric car, including road user charges, with a petrol car.',
  keywords: ['ev vs petrol cost nz', 'is an ev cheaper to run nz', 'ev road user charges cost per km'],
  inputs: {
    km: { type: 'number', label: 'Distance a year', default: 11_000, min: 1, max: 500_000, suffix: 'km' },
    litres: { type: 'number', label: 'Petrol car fuel use', default: 8, min: 1, max: 40, suffix: 'L/100 km' },
    petrol: PETROL_PRICE,
    kwh: EV_USE,
    home: HOME_POWER,
    share: { type: 'number', label: 'Charging away from home', default: 10, min: 0, max: 100, suffix: '%' },
    fast: { type: 'number', label: 'Public charging price', default: 85, min: 0, max: 300, suffix: 'c/kWh', help: 'Estimate for fast charging. Prices vary by network.' },
  },
  how: [`An EV pays for power plus road user charges of $${RATES.ruc.light} per 1,000 km. A petrol car pays its road tax inside the pump price.`, 'Only energy and road charges are compared here. Use the EV payback tool to include the purchase price and servicing.'],
  sources: ['nzta-ruc'],
  run({ km, litres, petrol, kwh, home, share, fast }) {
    const price = (home * (100 - share) + fast * share) / 10_000;
    const power = energyCost(100, kwh, price);
    const ruc = RATES.ruc.light / 10;
    const gas = energyCost(100, litres, petrol);
    const ev = power + ruc;
    const diff = ((gas - ev) * km) / 100;
    return {
      results: [
        { label: 'Cheaper to run', value: `${diff >= 0 ? 'EV' : 'Petrol'}, by ${money(Math.abs(diff), 0)} a year` },
        { label: 'EV per 100 km', value: money(ev) },
        { label: 'Petrol per 100 km', value: money(gas) },
        { label: 'EV a year', value: money((ev * km) / 100, 0) },
        { label: 'Petrol a year', value: money((gas * km) / 100, 0) },
        { label: 'Petrol price where they match', value: `${money(ev / litres)} a litre` },
      ],
      charts: [{
        type: 'stacked', title: 'Cost per 100 km', labels: ['EV', 'Petrol'], format: 'money',
        series: [{ name: 'Power or fuel', values: [power, gas] }, { name: 'Road user charges', values: [ruc, 0] }],
      }],
    };
  },
});
