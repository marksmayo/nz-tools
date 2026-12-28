import { fixed, money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'timber-lineal',
  category: 'home-diy',
  title: 'Timber lineal metres and cost',
  summary: 'Convert square metres or cubic metres of timber to lineal metres, and compare a price by the metre, square metre and cubic metre.',
  keywords: ['lineal metres calculator', 'cubic metres to lineal metres timber', 'm2 to lineal metres', 'timber price per cube nz'],
  inputs: {
    from: { type: 'select', label: 'I know the', options: { m2: 'Area to cover', m3: 'Volume of timber', lm: 'Lineal metres' }, default: 'm2' },
    amount: { type: 'number', label: 'Amount', default: 20, min: 0.001, max: 100000, help: 'In square metres, cubic metres or lineal metres, to match your choice.' },
    width: { type: 'number', label: 'Board cover width', default: 140, min: 10, max: 1000, suffix: 'mm', help: 'For cladding or flooring, use the width that shows once it is laid.' },
    thick: { type: 'number', label: 'Board thickness', default: 19, min: 3, max: 500, suffix: 'mm' },
    waste: { type: 'number', label: 'Allowance for waste', default: 10, min: 0, max: 50, suffix: '%' },
    price: { type: 'number', label: 'Price', default: 6.5, min: 0, max: 1000, prefix: '$', suffix: 'a lineal metre', help: 'Estimate to replace.' },
  },
  how: [
    'One square metre needs 1,000 divided by the board width (mm) lineal metres. One cubic metre holds 1,000,000 divided by width x thickness.',
    'Waste is added to the lineal metres. The square and cubic metre prices are the same price seen another way, so you can compare suppliers.',
  ],
  run({ from, amount, width, thick, waste, price }) {
    const perM2 = 1000 / width;
    const perM3 = 1e6 / (width * thick);
    const net = from === 'm2' ? amount * perM2 : from === 'm3' ? amount * perM3 : amount;
    const lineal = net * (1 + waste / 100);
    return {
      results: [
        { label: 'Lineal metres to buy', value: `${fixed(lineal, 1)} m` },
        { label: 'Cost', value: money(lineal * price) },
        { label: 'Area covered', value: `${fixed(net / perM2)} m²` },
        { label: 'Timber volume', value: `${fixed(lineal / perM3, 3)} m³` },
        { label: 'Same price by area', value: `${money(price * perM2)} a m²` },
        { label: 'Same price by volume', value: `${money(price * perM3, 0)} a m³` },
      ],
      notes: ['Merchants sell set lengths, usually in 300 mm or 600 mm steps, so check which lengths give the fewest offcuts.', 'Compare prices with GST included on both.'],
    };
  },
});
