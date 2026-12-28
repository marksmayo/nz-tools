import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const parse = (line: string) => {
  const [name, ...rest] = line.split(';').map((s) => s.trim());
  const [price, floor, land = 0] = rest.map((s) => Number(s.replace(/[$,\s]|m2|m²/g, '')));
  if (!(name && price > 0 && price <= 1e9 && floor > 0 && floor <= 1e6 && land >= 0 && land <= 1e9)) {
    throw new ToolError(`Could not read "${line.trim()}". Use: address; price; floor area; land area. Land is optional.`);
  }
  return { name, land, perFloor: price / floor, perLand: land > 0 ? price / land : null };
};

export default defineTool({
  slug: 'price-per-square-metre',
  category: 'property',
  title: 'House price per square metre',
  summary: 'Paste in a few listings to compare the price per square metre of floor area and land, cheapest first.',
  keywords: ['price per square metre nz', 'house price per m2', 'compare house listings', 'land price per square metre'],
  inputs: {
    homes: {
      type: 'textarea', label: 'Listings, one per line',
      default: '12 Kōwhai Street; 780,000; 130; 620\n4/8 Bay Road; 595,000; 85; 0\n31 Hill Terrace; 865,000; 165; 480',
      help: 'Address; price; floor area in m²; land area in m². Put 0 for land if it is a unit or apartment. Up to 20 lines.',
    },
  },
  how: [
    'Price per m² of floor is the asking or sale price divided by the floor area. Price per m² of land divides the same price by the section size, so it includes the house.',
    'It works best for similar homes in the same suburb. Small homes nearly always cost more per m², and age, condition, sun and land that cannot be built on all matter. Check whether the floor area includes the garage.',
  ],
  run({ homes }) {
    const lines = homes.split('\n').filter((l) => l.trim() !== '');
    if (lines.length > 20) throw new ToolError('Compare up to 20 listings at a time.');
    const list = lines.map(parse).sort((a, b) => a.perFloor - b.perFloor);
    const [best] = list;
    const [land] = list.flatMap((h) => (h.perLand === null ? [] : [{ name: h.name, perLand: h.perLand }])).sort((a, b) => a.perLand - b.perLand);
    const average = list.reduce((t, h) => t + h.perFloor, 0) / list.length;
    return {
      results: [
        { label: 'Lowest price per m² of floor', value: `${best.name}, ${money(best.perFloor, 0)}` },
        { label: 'Lowest price per m² of land', value: land ? `${land.name}, ${money(land.perLand, 0)}` : 'No land areas given' },
        { label: 'Average per m² of floor', value: money(average, 0) },
        { label: 'Listings compared', value: num(list.length) },
      ],
      charts: [{
        type: 'bar', title: 'Price per m² of floor', labels: list.map((h) => h.name), xLabel: 'Listing', format: 'money',
        series: [{ name: 'Per m²', values: list.map((h) => h.perFloor) }],
      }],
      tables: [{
        caption: 'All listings, cheapest floor area first', head: ['Listing', 'Per m² of floor', 'Per m² of land', 'Compared with average'],
        rows: list.map((h) => [h.name, money(h.perFloor, 0), h.perLand === null ? 'n/a' : money(h.perLand, 0), `${num((h.perFloor / average - 1) * 100, 0)}%`]),
      }],
    };
  },
});
