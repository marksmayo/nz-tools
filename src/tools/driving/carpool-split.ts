import { energyCost, PETROL_PRICE } from '../../lib/driving';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'carpool-split',
  category: 'driving',
  title: 'Carpool cost split',
  summary: 'Split the cost of a shared drive fairly: fuel, RUC, parking, tolls and wear, with or without the driver paying a share.',
  keywords: ['carpool cost calculator nz', 'split petrol money', 'how much petrol money to charge'],
  inputs: {
    km: { type: 'number', label: 'Total distance', default: 60, min: 0.1, max: 10_000, suffix: 'km', help: 'There and back, including detours to pick people up.' },
    use: { type: 'number', label: 'Fuel use', default: 8, min: 0, max: 60, suffix: 'L/100 km' },
    price: { ...PETROL_PRICE, label: 'Fuel price' },
    wear: { type: 'number', label: 'RUC, tyres and wear', default: 0, min: 0, max: 200, suffix: 'c/km', help: 'Use 7.6 to cover RUC on a light diesel or EV, or more to share wear.' },
    extras: { type: 'number', label: 'Parking and tolls', default: 12, min: 0, max: 2000, prefix: '$' },
    passengers: { type: 'number', label: 'Passengers', default: 2, min: 1, max: 60, integer: true },
    driver: { type: 'checkbox', label: 'The driver pays a share too', default: true },
    trips: { type: 'number', label: 'Trips a week', default: 5, min: 0, max: 30, integer: true },
  },
  how: ['Fuel, wear, parking and tolls are added up, then divided by everyone paying.', 'Keep it to sharing costs. If a driver makes a profit from passengers, passenger service licensing and different insurance can apply.'],
  run({ km, use, price, wear, extras, passengers, driver, trips }) {
    const fuel = energyCost(km, use, price);
    const total = fuel + (km * wear) / 100 + extras;
    const each = total / (passengers + (driver ? 1 : 0));
    return {
      results: [
        { label: 'Each passenger pays', value: money(each) },
        { label: 'Trip cost', value: money(total) },
        { label: 'Driver ends up paying', value: money(total - each * passengers) },
        { label: 'Passenger cost a week', value: money(each * trips) },
        { label: 'Saved a week by each passenger', value: money((total - each) * trips) },
      ],
      tables: [{ caption: 'Trip costs', head: ['Item', 'Cost'], rows: [['Fuel', money(fuel)], ['RUC and wear', money((km * wear) / 100)], ['Parking and tolls', money(extras)]] }],
      notes: ['Savings compare sharing with each person driving the same trip alone in a similar car.'],
    };
  },
});
