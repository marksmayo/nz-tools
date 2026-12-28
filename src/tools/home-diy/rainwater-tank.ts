import { num, plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rainwater-tank',
  category: 'home-diy',
  title: 'Rainwater tank calculator',
  summary: 'See how much rain your roof can collect in a year, whether it covers your water use, and how long a full tank will last.',
  keywords: ['rainwater collection calculator nz', 'rainwater tank size', 'litres of rain from roof', 'tank water how long will it last'],
  inputs: {
    roof: { type: 'number', label: 'Roof area, measured flat', default: 120, min: 1, max: 5000, suffix: 'm²', help: 'The footprint of the roof that drains to the tank. Ignore the pitch.' },
    rain: { type: 'number', label: 'Rain in a year', default: 1200, min: 100, max: 10000, suffix: 'mm', help: 'Estimate to replace with the average for your area. Much of the country gets 600 to 1,600 mm, and the West Coast far more.' },
    catch: { type: 'number', label: 'Share collected', default: 80, min: 10, max: 100, suffix: '%', help: 'Estimate. Some is lost to splash, evaporation and first-flush diverters.' },
    people: { type: 'number', label: 'People', default: 3, min: 0, max: 50, integer: true },
    use: { type: 'number', label: 'Water used by each person a day', default: 180, min: 0, max: 1000, suffix: 'litres', help: 'Estimate. Homes on tank water often use less than homes on town supply.' },
    tank: { type: 'number', label: 'Tank size', default: 25000, min: 100, max: 1000000, suffix: 'litres' },
  },
  how: [
    'One millimetre of rain on one square metre of roof is one litre. That is multiplied by the share you expect to collect.',
    'Days of supply are a full tank divided by daily use with no rain. The yearly balance does not show dry spells, so a home can run short in summer even when the year adds up.',
  ],
  sources: ['health-nz'],
  run({ roof, rain, catch: share, people, use, tank }) {
    const collected = (mm: number) => (roof * mm * share) / 100;
    const year = collected(rain);
    const daily = people * use;
    const rains = [400, 600, 800, 1000, 1200, 1400, 1600, 2000, 2400];
    return {
      results: [
        { label: 'Collected in a year', value: `${num(year, 0)} L` },
        { label: 'Average a day', value: `${num(year / 365, 0)} L` },
        { label: 'Over the year', value: year >= daily * 365 ? 'Covers your use' : `Short by ${num(daily * 365 - year, 0)} L` },
        { label: 'A full tank lasts', value: daily === 0 ? 'No daily use entered' : plural(Math.floor(tank / daily), 'day') },
        { label: 'Rain needed to fill the tank', value: `${num(tank / collected(1), 0)} mm` },
      ],
      charts: [{ type: 'bar', title: 'Water collected by yearly rainfall', labels: rains.map((m) => num(m)), xLabel: 'Rain in a year (mm)', series: [{ name: 'Collected', values: rains.map((m) => Math.round(collected(m))) }], unit: 'L' }],
      notes: ['Roof water can carry bird droppings, dust and lead. Drinking water needs clean gutters, a first-flush diverter, and filtering or treatment. Ask Health New Zealand or your council.', 'Rural homes may also need to keep water for firefighting. Large tanks and stands can need a building consent.'],
    };
  },
});
