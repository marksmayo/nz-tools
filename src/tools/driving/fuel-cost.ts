import { energyCost, PETROL_PRICE } from '../../lib/driving';
import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'fuel-cost',
  category: 'driving',
  title: 'Trip fuel cost calculator',
  summary: 'Work out the fuel cost and litres for any trip from the distance, your car\'s fuel use and the price at the pump.',
  keywords: ['fuel cost calculator nz', 'petrol cost for trip', 'how much petrol will I use'],
  inputs: {
    km: { type: 'number', label: 'Distance one way', default: 220, min: 0.1, max: 100_000, suffix: 'km' },
    back: { type: 'checkbox', label: 'Return trip', default: true },
    use: { type: 'number', label: 'Fuel use', default: 8, min: 0.5, max: 100, suffix: 'L/100 km', help: 'Real use is often 10% to 20% above the label.' },
    price: { ...PETROL_PRICE, label: 'Fuel price' },
    tank: { type: 'number', label: 'Tank size', default: 50, min: 1, max: 1000, suffix: 'litres' },
  },
  how: ['Distance divided by 100, times litres per 100 km, gives the litres. Litres times the pump price gives the cost.', 'Diesel vehicles also pay road user charges, which this leaves out. Use the road user charges calculator for those.'],
  run({ km, back, use, price, tank }) {
    const total = km * (back ? 2 : 1);
    const litres = (total * use) / 100;
    const cost = energyCost(total, use, price);
    return {
      results: [
        { label: 'Fuel cost', value: money(cost) },
        { label: 'Fuel used', value: `${num(litres, 1)} litres` },
        { label: 'Total distance', value: `${num(total, 1)} km` },
        { label: 'Cost per kilometre', value: `${num((cost / total) * 100, 1)}c` },
        { label: 'Tanks of fuel', value: num(litres / tank, 1) },
      ],
      notes: ['Hills, towing, roof racks and stop-start traffic all push fuel use up.'],
    };
  },
});
