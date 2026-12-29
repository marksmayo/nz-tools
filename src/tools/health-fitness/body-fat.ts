import { num, pct } from '../../lib/format';
import { HEALTHLINE, SEX } from '../../lib/health-fitness';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'body-fat',
  category: 'health-fitness',
  title: 'Body fat estimate',
  summary: 'Estimate an adult’s body fat percentage from a tape measure around the neck, waist and hips, using the US Navy method.',
  keywords: ['body fat calculator', 'us navy body fat calculator cm', 'body fat percentage tape measure', 'lean body mass'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 100, integer: true, suffix: 'years', help: 'The method is for adults only.' },
    sex: { type: 'select', label: 'Sex used in the formula', options: SEX, default: 'female' },
    height: { type: 'number', label: 'Height', default: 168, min: 120, max: 230, suffix: 'cm' },
    weight: { type: 'number', label: 'Weight', default: 70, min: 30, max: 300, suffix: 'kg' },
    neck: { type: 'number', label: 'Neck', default: 33, min: 20, max: 80, suffix: 'cm', help: 'Just below the voice box.' },
    waist: { type: 'number', label: 'Waist', default: 78, min: 40, max: 250, suffix: 'cm', help: 'Narrowest point for women, at the navel for men. Breathe out and relax.' },
    hip: { type: 'number', label: 'Hips', default: 100, min: 50, max: 250, suffix: 'cm', help: 'Widest point.', showIf: { field: 'sex', in: ['female'] } },
  },
  how: [
    'The US Navy method uses logarithms of height and waist less neck, with hips added for women, to estimate body density and from that body fat.',
    'It can be out by 3 to 4 percentage points or more, and it was built from a group of US service people, so it may fit other ethnicities, older adults and very muscular people less well. A trend over time tells you more than one reading.',
    'It is for adults aged 18 and over and does not work in pregnancy.',
  ],
  run({ age, sex, height, weight, neck, waist, hip }) {
    const girth = sex === 'male' ? waist - neck : waist + hip - neck;
    if (girth <= 0) throw new ToolError('Your waist must be larger than your neck. Check the measurements.');
    const density = sex === 'male'
      ? 1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(height)
      : 1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(height);
    const fat = 495 / density - 450;
    if (fat < 3 || fat > 65) throw new ToolError('Those measurements give a result outside the range this method can estimate. Check each one, in centimetres.');
    return {
      results: [
        { label: 'Estimated body fat', value: pct(fat, 1) },
        { label: 'Likely range', value: `${num(Math.max(0, fat - 4), 0)} to ${num(fat + 4, 0)}%` },
        { label: 'Fat mass', value: `${num(weight * fat / 100, 1)} kg` },
        { label: 'Lean mass', value: `${num(weight * (1 - fat / 100), 1)} kg` },
      ],
      notes: [
        'Body fat is essential for health, and there is no single ideal figure. Very low levels can upset hormones, bones and mood.',
        ...(age >= 60 ? ['Body fat naturally rises with age as muscle falls. Strength exercise helps keep muscle.'] : []),
        HEALTHLINE,
      ],
    };
  },
});
