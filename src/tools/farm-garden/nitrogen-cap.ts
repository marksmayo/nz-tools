import { num, pct } from '../../lib/format';
import { defineTool } from '../../lib/types';

const CAP = 190;
export default defineTool({
  slug: 'nitrogen-cap',
  category: 'farm-garden',
  title: 'Nitrogen cap check',
  summary: 'Check your synthetic nitrogen use against the 190 kg N per hectare yearly cap and see how much urea you have left.',
  keywords: ['nitrogen cap nz', '190 kg n per ha', 'synthetic nitrogen fertiliser cap', 'n cap calculator dairy'],
  inputs: {
    area: { type: 'number', label: 'Grazed land', default: 120, min: 0.1, max: 100_000, suffix: 'ha', help: 'Leave out arable and horticultural land that is not grazed.' },
    urea: { type: 'number', label: 'Urea used, 1 July to 30 June', default: 40, min: 0, max: 100_000, suffix: 't' },
    other: { type: 'number', label: 'Other synthetic N fertiliser', default: 0, min: 0, max: 100_000, suffix: 't' },
    otherN: { type: 'number', label: 'Nitrogen in the other product', default: 18, min: 0, max: 100, suffix: '%', help: 'Read this from the label.' },
    highest: { type: 'number', label: 'Most N on any pasture hectare', default: 160, min: 0, max: 2000, suffix: 'kg N/ha', help: 'The cap applies to each hectare as well as the average. Leave out forage crops.' },
  },
  how: [
    'The national environmental standards for freshwater cap synthetic nitrogen fertiliser at 190 kg N per hectare in each year from 1 July to 30 June. The rule has applied since 1 July 2021 to farms with grazed land.',
    'Urea is 46% nitrogen. The average is all synthetic N divided by grazed hectares. Forage crops can go above 190 if other land offsets them, but no hectare of pasture can.',
    'Effluent, compost and clover nitrogen are not synthetic and are not counted. Council plans can be stricter, small farms may be outside the rule, and dairy farmers must report their use, so check with your regional council. This is not a compliance decision.',
  ],
  sources: ['mfe-ncap', 'dairynz'],
  run({ area, urea, other, otherN, highest }) {
    const kg = urea * 460 + other * otherN * 10;
    const average = kg / area;
    const left = CAP * area - kg;
    return {
      results: [
        { label: 'Average N applied', value: `${num(average, 1)} kg N/ha` },
        { label: 'Result', value: left < 0 ? 'Over the cap on average' : highest > CAP ? 'Over the cap on some pasture' : 'Within the 190 kg cap' },
        { label: 'Share of cap used', value: pct(average / CAP * 100, 0) },
        { label: left < 0 ? 'Nitrogen over the cap' : 'Nitrogen left', value: `${num(Math.abs(left), 0)} kg N` },
        { label: 'Same amount as urea', value: `${num(Math.abs(left) / 460, 1)} t` },
      ],
      charts: [{ type: 'bar', title: 'Your nitrogen use and the cap', labels: ['Farm average', 'Highest pasture hectare', 'Cap'], unit: 'kg N/ha', series: [{ name: 'Synthetic nitrogen', values: [average, highest, CAP] }] }],
      notes: left < 0 || highest > CAP ? ['Going over the cap needs a resource consent. Talk to your regional council before applying more.'] : [],
    };
  },
});
