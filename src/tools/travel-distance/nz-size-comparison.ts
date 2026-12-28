import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const NZ = 268_000;
/** Rounded total areas in square km. */
const PLACES = {
  australia: ['Australia', 7_692_000], california: ['California', 424_000], canada: ['Canada', 9_985_000],
  china: ['China', 9_597_000], colorado: ['Colorado', 269_600], fiji: ['Fiji', 18_300], france: ['France (European part)', 551_500],
  germany: ['Germany', 357_600], india: ['India', 3_287_000], ireland: ['Ireland (Republic)', 70_300], italy: ['Italy', 301_300],
  japan: ['Japan', 378_000], philippines: ['Philippines', 300_000], singapore: ['Singapore', 735], tasmania: ['Tasmania', 68_400],
  texas: ['Texas', 695_700], uk: ['United Kingdom', 243_600], usa: ['United States', 9_834_000],
} as const;
type Place = keyof typeof PLACES;
const OPTIONS = Object.fromEntries(Object.entries(PLACES).map(([k, [name]]) => [k, name])) as Record<Place, string>;
const NZ_PARTS = { nz: 'All of New Zealand', south: 'South Island', north: 'North Island', stewart: 'Stewart Island' } as const;
const PART_AREA = { nz: NZ, south: 150_400, north: 113_700, stewart: 1_750 };

export default defineTool({
  slug: 'nz-size-comparison',
  category: 'travel-distance',
  title: 'How big is New Zealand compared with...',
  summary: 'Compare the land area of New Zealand, or one of its islands, with countries and states such as the UK, Japan, Texas and Australia.',
  keywords: ['how big is new zealand', 'nz size compared to uk', 'new zealand area km2', 'nz vs japan size'],
  inputs: {
    part: { type: 'select', label: 'Compare', options: NZ_PARTS, default: 'nz' },
    place: { type: 'select', label: 'With', options: OPTIONS, default: 'uk' },
  },
  how: [
    'The tool divides one area by the other. New Zealand is about 268,000 square km, the South Island 150,400, the North Island 113,700 and Stewart Island 1,750.',
    'All areas are rounded general reference figures. Sources differ by a percent or two because some count lakes and small islands and others do not. World maps often draw New Zealand smaller or larger than it is, because flat maps stretch land near the poles.',
  ],
  run({ part, place }) {
    const [name, area] = PLACES[place];
    const mine = PART_AREA[part];
    const label = NZ_PARTS[part];
    const bigger = mine >= area;
    return {
      results: [
        { label: 'Size comparison', value: bigger ? `${label} is ${num(mine / area, 2)} times the size` : `The other place is ${num(area / mine, 2)} times the size` },
        { label: 'As a share of the other place', value: `${num((mine / area) * 100, 1)}%` },
        { label, value: `${num(mine)} km²` },
        { label: 'Other place', value: `${name}, ${num(area)} km²` },
        { label: 'Difference', value: `${num(Math.abs(mine - area))} km²` },
      ],
      charts: [{ type: 'bar', title: 'Area', labels: [label, name], unit: 'km²', series: [{ name: 'Area', values: [mine, area] }] }],
    };
  },
});
