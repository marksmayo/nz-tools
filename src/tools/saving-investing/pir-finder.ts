import { RATES } from '../../data/rates';
import { pct } from '../../lib/format';
import { dollars } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const [low, middle, high] = RATES.incomeTax.map((b) => b.upTo);
/** PIR from one year's taxable income and PIE income. */
const pirFor = (income: number, pie: number) =>
  income <= low && income + pie <= middle ? 10.5 : income <= middle && income + pie <= high ? 17.5 : 28;

export default defineTool({
  slug: 'pir-finder',
  category: 'saving-investing',
  title: 'PIR rate finder',
  summary: 'Find your prescribed investor rate (10.5%, 17.5% or 28%) for KiwiSaver and other PIE funds from your last two years of income.',
  keywords: ['pir rate nz', 'what is my pir', 'prescribed investor rate', 'kiwisaver tax rate', 'pie tax rate'],
  inputs: {
    income1: dollars('Taxable income last tax year', 52_000, { help: 'Year ended 31 March. Salary, benefits, interest and so on, before tax. Leave out PIE and KiwiSaver income.' }),
    pie1: dollars('PIE income last tax year', 500, { help: 'KiwiSaver and other PIE income, from your tax certificate or myIR.' }),
    income2: dollars('Taxable income the year before', 50_000),
    pie2: dollars('PIE income the year before', 400),
  },
  how: [
    'For each of the last two tax years: 10.5% applies if taxable income was $15,600 or less and taxable plus PIE income was $53,500 or less.',
    '17.5% applies if taxable income was $53,500 or less and taxable plus PIE income was $78,100 or less. Otherwise it is 28%.',
    'You can use the lower of the two years. These thresholds have applied since 1 April 2025.',
    'This is for New Zealand tax residents investing in their own name. Trusts, companies, non-residents and people who recently moved here follow other rules. Joint investors use the higher of their two rates. Check with Inland Revenue if you are unsure.',
  ],
  sources: ['ird-pir', 'ird-tax-rates'],
  run({ income1, pie1, income2, pie2 }) {
    const [a, b] = [pirFor(income1, pie1), pirFor(income2, pie2)];
    return {
      results: [
        { label: 'Your PIR', value: pct(Math.min(a, b)) },
        { label: 'Based on last tax year', value: pct(a) },
        { label: 'Based on the year before', value: pct(b) },
      ],
      notes: ['Tell your KiwiSaver or fund provider if this is not the rate they hold. If you never gave them one, you are taxed at 28%.'],
    };
  },
});
