import { money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'commute-cost',
  category: 'work-leave',
  title: 'Commute cost calculator',
  summary: 'Compare driving to work with the bus, train or ferry: the yearly cost of each and the hours you spend getting there.',
  keywords: ['commute cost calculator nz', 'driving vs bus cost', 'cost of commuting', 'public transport savings'],
  inputs: {
    km: { type: 'number', label: 'Distance to work, one way', default: 18, min: 0, max: 300, suffix: 'km' },
    perKm: { type: 'number', label: 'Car cost per km', default: 0.35, min: 0, max: 5, prefix: '$', help: 'An estimate for fuel, tyres and servicing. Replace it with your own figure.' },
    parking: { type: 'number', label: 'Parking and tolls a day', default: 12, min: 0, max: 200, prefix: '$' },
    carMinutes: { type: 'number', label: 'Driving time, one way', default: 35, min: 0, max: 300, suffix: 'minutes' },
    fare: { type: 'number', label: 'Public transport fare, one way', default: 4.5, min: 0, max: 200, prefix: '$', help: 'An example fare. Use your own card fare, after any weekly cap.' },
    busMinutes: { type: 'number', label: 'Public transport time, door to door', default: 50, min: 0, max: 300, suffix: 'minutes' },
    days: { type: 'number', label: 'Days you go in each week', default: 4, min: 0.5, max: 7, suffix: 'days' },
    weeks: { type: 'number', label: 'Working weeks a year', default: 46, min: 1, max: 52, suffix: 'weeks', help: 'About 46 after annual leave and public holidays.' },
  },
  how: [
    'Each option is the return trip cost times the days you go in over a year. Driving is distance times your cost per km, plus parking.',
    'Registration, insurance and loss of value are not in the default car cost, because you usually pay them whether you commute or not. If giving up a car is an option, use a higher cost per km. The cost of getting to work is not tax deductible for employees.',
  ],
  run({ km, perKm, parking, carMinutes, fare, busMinutes, days, weeks }) {
    const trips = days * weeks;
    const car = (km * 2 * perKm + parking) * trips;
    const bus = fare * 2 * trips;
    const carHours = (carMinutes * 2 * trips) / 60;
    const busHours = (busMinutes * 2 * trips) / 60;
    const cheaper = car === bus ? 'Both cost the same' : `${car > bus ? 'Public transport' : 'Driving'}, by ${money(Math.abs(car - bus), 0)} a year`;
    return {
      results: [
        { label: 'Cheaper option', value: cheaper },
        { label: 'Driving a year', value: money(car, 0) },
        { label: 'Public transport a year', value: money(bus, 0) },
        { label: 'Hours driving a year', value: num(carHours, 0) },
        { label: 'Hours on public transport a year', value: num(busHours, 0) },
      ],
      charts: [{
        type: 'bar', title: 'Yearly commuting cost', labels: ['Driving', 'Public transport'], format: 'money',
        series: [{ name: 'Cost', values: [car, bus] }],
      }],
    };
  },
});
