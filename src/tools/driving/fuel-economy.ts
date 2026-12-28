import { PETROL_PRICE } from '../../lib/driving';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'fuel-economy',
  category: 'driving',
  title: 'Fuel economy calculator',
  summary: 'Work out your real fuel use in L/100 km, km per litre and mpg from two odometer readings and a full tank refill.',
  keywords: ['fuel economy calculator nz', 'litres per 100km calculator', 'km per litre to mpg'],
  inputs: {
    start: { type: 'number', label: 'Odometer at the last full tank', default: 84_200, min: 0, max: 2_000_000, suffix: 'km' },
    end: { type: 'number', label: 'Odometer at this fill', default: 84_800, min: 0, max: 2_000_000, suffix: 'km' },
    litres: { type: 'number', label: 'Litres to fill it again', default: 48, min: 0.1, max: 2000, suffix: 'litres' },
    price: PETROL_PRICE,
    km: { type: 'number', label: 'Distance you drive a year', default: 11_000, min: 0, max: 500_000, suffix: 'km' },
  },
  how: ['Fill the tank, drive, then fill it again. The litres that go back in are what you used over the distance between the two readings.', 'One imperial gallon is 4.546 litres and one mile is 1.609 km. The mpg figure is imperial, not US.'],
  run({ start, end, litres, price, km }) {
    if (end <= start) throw new ToolError('The second odometer reading must be higher than the first.');
    const distance = end - start;
    const per100 = (litres / distance) * 100;
    return {
      results: [
        { label: 'Fuel use', value: `${num(per100, 1)} L/100 km` },
        { label: 'Kilometres per litre', value: num(distance / litres, 1) },
        { label: 'Miles per gallon (imperial)', value: num(distance / 1.609344 / (litres / 4.54609), 1) },
        { label: 'Fuel cost per 100 km', value: money(per100 * price) },
        { label: 'Fuel cost a year', value: money((per100 * price * km) / 100, 0) },
        { label: 'Distance on this tank', value: `${num(distance, 0)} km` },
      ],
      notes: ['Average several fills for a fair figure: one tank can be 10% out.'],
    };
  },
});
