import { energyCost, payback, PETROL_PRICE } from '../../lib/driving';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'hybrid-payback',
  category: 'driving',
  title: 'Hybrid or petrol payback calculator',
  summary: 'Find how many years and kilometres it takes for a hybrid to repay its extra price in fuel, and the petrol it saves.',
  keywords: ['hybrid vs petrol nz', 'is a hybrid worth it nz', 'hybrid fuel savings calculator'],
  inputs: {
    extra: { type: 'number', label: 'Extra price of the hybrid', default: 3000, min: 0, max: 200_000, prefix: '$' },
    km: { type: 'number', label: 'Distance a year', default: 12_000, min: 100, max: 500_000, suffix: 'km' },
    petrol: { type: 'number', label: 'Petrol model fuel use', default: 7.5, min: 1, max: 40, suffix: 'L/100 km' },
    hybrid: { type: 'number', label: 'Hybrid fuel use', default: 4.7, min: 0.5, max: 40, suffix: 'L/100 km' },
    price: PETROL_PRICE,
  },
  how: ['The litres saved per 100 km times the petrol price gives the saving. The extra price divided by it gives the distance and time to break even.', 'This is for ordinary hybrids that never plug in. They pay no road user charges. Plug-in hybrids do.'],
  sources: ['nzta-ruc'],
  run({ extra, km, petrol, hybrid, price }) {
    if (hybrid >= petrol) throw new ToolError('The hybrid should use less fuel than the petrol model. Check the two fuel figures.');
    const saving = energyCost(km, petrol - hybrid, price);
    const litres = (km * (petrol - hybrid)) / 100;
    return {
      results: [
        { label: 'Payback time', value: payback(extra, saving) },
        { label: 'Payback distance', value: saving > 0 ? `${num((extra / saving) * km, 0)} km` : 'Never at these prices' },
        { label: 'Fuel saving a year', value: money(saving, 0) },
        { label: 'Petrol saved a year', value: `${num(litres, 0)} litres` },
      ],
      tables: [{ caption: 'Saving a year at other petrol prices', head: ['Petrol price', 'Saving a year'], rows: [2, 2.5, 3, 3.5, 4].map((p) => [money(p), money(litres * p, 0)]) }],
      notes: ['Hybrids save most in town and least on the open road.'],
    };
  },
});
