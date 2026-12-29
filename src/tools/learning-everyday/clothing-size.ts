import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const GARMENT = { women: "Women’s clothing", jacket: "Men’s jackets and suits", trousers: "Men’s trousers" } as const;
const SYSTEMS = { nz: 'NZ / Australia', uk: 'UK', us: 'US', eu: 'EU (Germany, Netherlands)' } as const;
/** size = base x multiplier + offset. Base is the NZ dress size, chest inches or waist inches. */
const RULE = {
  women: { nz: [1, 0], uk: [1, 0], us: [1, -4], eu: [1, 28], min: 4, max: 30 },
  jacket: { nz: [2.5, 2], uk: [1, 0], us: [1, 0], eu: [1, 10], min: 30, max: 60 },
  trousers: { nz: [2.5, 2], uk: [1, 0], us: [1, 0], eu: [1, 16], min: 26, max: 54 },
} as const;

export default defineTool({
  slug: 'clothing-size',
  category: 'learning-everyday',
  title: 'Clothing size converter',
  summary: 'Convert women’s dress sizes and men’s jacket and trouser sizes between New Zealand, UK, US and European labels.',
  keywords: ['clothing size conversion nz', 'nz size 12 in us', 'eu 40 to nz size', 'mens trouser size 87 in inches'],
  inputs: {
    garment: { type: 'select', label: 'Clothing', options: GARMENT, default: 'women' },
    system: { type: 'select', label: 'I know the size in', options: SYSTEMS, default: 'nz' },
    size: { type: 'number', label: 'Size', default: 12, min: 0, max: 160 },
  },
  how: [
    "Women’s sizes in New Zealand match the UK, are 4 above the US and 28 below the EU. So NZ 12 is UK 12, US 8 and EU 40. French and Italian sizes run 2 and 4 above that EU figure.",
    "Men’s jackets go by chest: inches in the UK and US, and inches plus 10 in the EU. NZ labels go up in fives, such as 92, 97 and 102, close to the chest in cm. Men’s trousers go by waist: NZ labels such as 87 match a 34 inch waist, which is EU 50.",
    'There is no legal standard for clothing sizes and brands vary a lot. When you can, compare your measurements with the size chart of the shop.',
  ],
  run({ garment, system, size }) {
    const r = RULE[garment];
    const base = Math.round((size - r[system][1]) / r[system][0]);
    if (base < r.min || base > r.max) throw new ToolError('That size is outside the usual range. Check the type of clothing and which system the size is in.');
    const row = (b: number) => (['nz', 'uk', 'us', 'eu'] as const).map((k) => num(b * r[k][0] + r[k][1], 0));
    const [nz, uk, us, eu] = row(base);
    const near = [-4, -2, 0, 2, 4].map((d) => base + d).filter((b) => b >= r.min && b <= r.max);
    return {
      results: [
        { label: garment === 'women' ? 'NZ size' : 'NZ size (cm)', value: nz },
        { label: 'UK size', value: uk },
        { label: 'US size', value: us },
        { label: 'EU size', value: eu },
      ],
      tables: [{ caption: 'Sizes either side', head: ['NZ', 'UK', 'US', 'EU'], rows: near.map(row) }],
    };
  },
});
