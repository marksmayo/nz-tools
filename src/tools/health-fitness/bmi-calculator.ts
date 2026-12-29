import { fixed, num } from '../../lib/format';
import { HEALTHLINE, bmi } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

const BANDS = [
  { under: 18.5, name: 'Underweight' }, { under: 25, name: 'Healthy weight range' },
  { under: 30, name: 'Overweight range' }, { under: Infinity, name: 'Obese range' },
];
export default defineTool({
  slug: 'bmi-calculator',
  category: 'health-fitness',
  title: 'BMI calculator',
  summary: 'Work out an adult’s body mass index in kilograms and centimetres, see the range it falls in, and learn where BMI falls short.',
  keywords: ['bmi calculator nz', 'body mass index', 'healthy weight for height', 'bmi chart adults'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 35, min: 18, max: 120, integer: true, suffix: 'years', help: 'Adults only. Children and teenagers need a growth chart.' },
    height: { type: 'number', label: 'Height', default: 170, min: 100, max: 250, suffix: 'cm' },
    weight: { type: 'number', label: 'Weight', default: 70, min: 25, max: 400, suffix: 'kg' },
  },
  how: [
    'BMI is weight in kilograms divided by height in metres squared. The Ministry of Health uses these adult ranges: under 18.5, 18.5 to 24.9, 25 to 29.9, and 30 or more.',
    'BMI cannot tell muscle from fat or show where fat sits. It can mislead for muscular people, older adults and some ethnic groups. At the same BMI, many Asian people face higher health risks, while Māori and Pacific people often carry more lean mass, so talk about your own risk with your doctor or nurse.',
    'It is for adults aged 18 and over, and should not be used in pregnancy.',
  ],
  sources: ['moh-weight'],
  run({ age, height, weight }) {
    // The ranges are set for one decimal place, so 24.98 is 25.0.
    const value = Number(bmi(weight, height).toFixed(1));
    const m2 = (height / 100) ** 2;
    return {
      results: [
        { label: 'BMI', value: fixed(value, 1) },
        { label: 'Range', value: BANDS.find((b) => value < b.under)!.name },
        { label: 'Weights in the 18.5 to 25 range', value: `${num(18.5 * m2, 1)} to ${num(25 * m2, 1)} kg` },
      ],
      notes: [
        'This is a screening number, not a diagnosis or a judgement. How you eat, move, sleep and feel matters too.',
        ...(age >= 65 ? ['For people over 65, a BMI a little above this range is often no concern, and unplanned weight loss is worth a check-up.'] : []),
        ...(value < 18.5 ? ['A low BMI can have many causes. It is a good idea to see your doctor or nurse.'] : []),
        HEALTHLINE,
      ],
    };
  },
});
