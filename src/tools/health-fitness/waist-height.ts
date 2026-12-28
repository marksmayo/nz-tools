import { fixed, num } from '../../lib/format';
import { HEALTHLINE } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'waist-height',
  category: 'health-fitness',
  title: 'Waist to height ratio',
  summary: 'Check whether your waist is less than half your height, a simple guide to health risk for adults that works alongside BMI.',
  keywords: ['waist to height ratio calculator', 'waist less than half height', 'healthy waist size nz', 'waist measurement health risk'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 40, min: 18, max: 120, integer: true, suffix: 'years', help: 'Adults only.' },
    height: { type: 'number', label: 'Height', default: 170, min: 100, max: 250, suffix: 'cm' },
    waist: { type: 'number', label: 'Waist', default: 82, min: 40, max: 250, suffix: 'cm', help: 'Halfway between your lowest rib and the top of your hip bone, after breathing out.' },
  },
  how: [
    'Waist is divided by height in the same units. Guidance from NICE in the UK treats 0.5 to 0.59 as increased health risk and 0.6 or more as higher risk, with the same bands for men, women and all ethnic groups. New Zealand has no official bands for this ratio.',
    'It hints at fat around the organs, which BMI misses. NICE uses it for adults with a BMI under 35. It is not suitable in pregnancy or with conditions that swell the belly.',
  ],
  sources: ['nice-weight'],
  run({ height, waist }) {
    const ratio = waist / height;
    return {
      results: [
        { label: 'Waist to height ratio', value: fixed(ratio) },
        { label: 'What it suggests', value: ratio < 0.4 ? 'Below the usual range' : ratio < 0.5 ? 'No increased risk' : ratio < 0.6 ? 'Increased health risk' : 'Higher health risk' },
        { label: 'Half your height', value: `${num(height / 2, 1)} cm` },
      ],
      notes: [
        ratio < 0.5
          ? 'A waist under half your height is a good sign, though blood pressure, cholesterol and family history matter too.'
          : 'This is a prompt for a chat, not a diagnosis. Your doctor or nurse can offer a heart and diabetes check.',
        HEALTHLINE,
      ],
    };
  },
});
