import { money, num } from '../../lib/format';
import { cheaper } from '../../lib/household-budget';
import { dollars } from '../../lib/saving-investing';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'insurance-excess',
  category: 'household-budget',
  title: 'Insurance excess break-even',
  summary: 'Work out if a higher excess is worth the cheaper premium, based on how many years you usually go between claims.',
  keywords: ['insurance excess calculator', 'higher excess lower premium', 'car insurance excess nz', 'house insurance excess worth it'],
  inputs: {
    lowExcess: dollars('Lower excess', 400, { max: 100_000 }),
    lowPremium: dollars('Premium with the lower excess', 1150, { max: 100_000, suffix: 'a year' }),
    highExcess: dollars('Higher excess', 1000, { max: 100_000 }),
    highPremium: dollars('Premium with the higher excess', 980, { max: 100_000, suffix: 'a year' }),
    years: { type: 'number', label: 'Years between claims', default: 7, min: 0.5, max: 100, suffix: 'years', help: 'Your best guess, from your own history.' },
  },
  how: [
    'Break-even years = extra excess / premium saved each year. If you go longer than that between claims, the higher excess costs less.',
    'Average yearly cost = premium + excess / years between claims.',
    'Only choose an excess you could pay tomorrow. Changing it can also affect no-claims discounts and what your bank requires. The example premiums are made up, so ask your insurer for both quotes.',
  ],
  run({ lowExcess, lowPremium, highExcess, highPremium, years }) {
    if (highExcess <= lowExcess) throw new ToolError('The higher excess must be more than the lower one.');
    const saved = lowPremium - highPremium;
    if (saved <= 0) throw new ToolError('The higher excess does not lower the premium, so the lower excess is the better deal.');
    const low = lowPremium + lowExcess / years;
    const high = highPremium + highExcess / years;
    return {
      results: [
        { label: 'Better for you', value: cheaper(low, high, 'Lower excess', 'Higher excess') },
        { label: 'Break-even', value: `${num((highExcess - lowExcess) / saved, 1)} years between claims` },
        { label: 'Premium saved each year', value: money(saved) },
        { label: 'Lower excess average cost', value: `${money(low)} a year` },
        { label: 'Higher excess average cost', value: `${money(high)} a year` },
      ],
    };
  },
});
