import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const NUTRIENTS = { n: 'Nitrogen', p: 'Phosphorus', k: 'Potassium', s: 'Sulphur' } as const;
export default defineTool({
  slug: 'fertiliser-rate',
  category: 'farm-garden',
  title: 'Fertiliser rate calculator',
  summary: 'Convert the kilograms of N, P, K or S you want into kilograms of product per hectare, total tonnes, bags and cost.',
  keywords: ['fertiliser calculator nz', 'urea rate per hectare', 'kg n per ha to kg urea', 'npks calculator'],
  inputs: {
    area: { type: 'number', label: 'Area to spread', default: 20, min: 0.01, max: 100_000, suffix: 'ha' },
    nutrient: { type: 'select', label: 'Nutrient to aim for', options: NUTRIENTS, default: 'n' },
    rate: { type: 'number', label: 'Nutrient wanted', default: 30, min: 0.1, max: 500, suffix: 'kg/ha' },
    n: { type: 'number', label: 'Nitrogen in product', default: 46, min: 0, max: 100, suffix: '%', help: 'Copy the N-P-K-S numbers from the bag or docket. Urea is 46-0-0-0.' },
    p: { type: 'number', label: 'Phosphorus in product', default: 0, min: 0, max: 100, suffix: '%' },
    k: { type: 'number', label: 'Potassium in product', default: 0, min: 0, max: 100, suffix: '%' },
    s: { type: 'number', label: 'Sulphur in product', default: 0, min: 0, max: 100, suffix: '%' },
    price: { type: 'number', label: 'Product price', default: 1000, min: 0, max: 20_000, prefix: '$', suffix: 'a tonne', help: 'An estimate to replace with your quote.' },
  },
  how: [
    'Product per hectare is the nutrient you want divided by the share of that nutrient in the product. The table shows what else goes on at the same rate.',
    'New Zealand labels give elemental N, P, K and S. Some imported labels show P2O5 and K2O, which need converting first.',
    'Base rates on a soil test and your nutrient budget. The synthetic nitrogen cap is covered in our nitrogen cap check.',
  ],
  sources: ['mfe-ncap'],
  run(v) {
    const pcts = { n: v.n, p: v.p, k: v.k, s: v.s };
    if (pcts[v.nutrient] === 0) throw new ToolError(`This product has no ${NUTRIENTS[v.nutrient].toLowerCase()}. Enter its percentage or choose another nutrient.`);
    if (v.n + v.p + v.k + v.s > 100) throw new ToolError('The nutrient percentages add to more than 100. Check the label.');
    const product = v.rate / pcts[v.nutrient] * 100;
    const tonnes = product * v.area / 1000;
    return {
      results: [
        { label: 'Product rate', value: `${num(product, 1)} kg/ha` },
        { label: 'Total product', value: `${num(tonnes)} t` },
        { label: 'Cost', value: money(tonnes * v.price, 0) },
        { label: 'Cost per kg of nutrient', value: money(v.price / 10 / pcts[v.nutrient]) },
      ],
      tables: [{ caption: 'Nutrients applied', head: ['Nutrient', 'kg/ha', 'Total kg'], rows: (['n', 'p', 'k', 's'] as const).map((x) => [NUTRIENTS[x], num(product * pcts[x] / 100, 1), num(product * pcts[x] / 100 * v.area, 0)]) }],
    };
  },
});
