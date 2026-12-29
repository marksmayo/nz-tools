import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const WHO = { men: "Men’s", women: "Women’s", kids: "Kids’ (to size 13)" } as const;
const SYSTEMS = { nz: 'NZ / Australia', uk: 'UK', us: 'US', eu: 'EU', foot: 'Foot length in cm' } as const;
/** UK size + base = last length in thirds of an inch. nz and us are added to the UK size. */
const RULE = {
  men: { base: 25, nz: 0, us: 1, min: 3, max: 16 }, women: { base: 25, nz: 2, us: 2, min: 1, max: 12 }, kids: { base: 12, nz: 0, us: 1, min: 2, max: 13.5 },
} as const;
const EU = 1.27;
const half = (n: number) => Math.round(n * 2) / 2;
const footCm = (uk: number, base: number) => ((uk + base) / 3 - 0.5) * 2.54;

export default defineTool({
  slug: 'shoe-size',
  category: 'learning-everyday',
  title: 'Shoe size converter',
  summary: 'Convert men’s, women’s and kids’ shoe sizes between New Zealand, UK, US and EU, or start from your foot length in cm.',
  keywords: ['shoe size conversion nz', 'nz to eu shoe size', 'us womens shoe size to nz', 'kids shoe size cm nz'],
  inputs: {
    who: { type: 'select', label: 'Shoes for', options: WHO, default: 'women' },
    system: { type: 'select', label: 'I know the size in', options: SYSTEMS, default: 'eu' },
    size: { type: 'number', label: 'Size', default: 39, min: 0.5, max: 60 },
  },
  how: [
    "In New Zealand, men’s and kids’ shoes normally use UK sizes, and women’s normally use US sizes, two above the UK size. US men’s and kids’ sizes are one above UK.",
    'A UK size step is a third of an inch and an EU step is two thirds of a centimetre, so the two never line up exactly. Results are rounded to the nearest half size, or whole size for EU. Foot length allows about 13 mm of room in the shoe.',
    'Brands differ by up to a full size, so check the size chart of the brand and measure both feet at the end of the day.',
  ],
  run({ who, system, size }) {
    const r = RULE[who];
    const exact = system === 'eu' ? size / EU - r.base
      : system === 'foot' ? (size / 2.54 + 0.5) * 3 - r.base
        : system === 'uk' ? size : size - r[system];
    const uk = half(exact);
    if (uk < r.min || uk > r.max) throw new ToolError('That size is outside the usual range. Check who the shoes are for and which system the size is in.');
    const row = (u: number) => [num(u + r.nz), num(u), num(u + r.us), num((u + r.base) * EU, 0), `${num(footCm(u, r.base), 1)} cm`];
    const [nz, u, us, eu, foot] = row(uk);
    const near = [-1, -0.5, 0, 0.5, 1].map((d) => uk + d).filter((x) => x >= r.min && x <= r.max);
    return {
      results: [
        { label: 'NZ size', value: nz },
        { label: 'UK size', value: u },
        { label: 'US size', value: us },
        { label: 'EU size', value: eu },
        { label: 'Fits a foot of about', value: foot },
      ],
      tables: [{ caption: 'Sizes either side', head: ['NZ', 'UK', 'US', 'EU', 'Foot'], rows: near.map(row) }],
    };
  },
});
