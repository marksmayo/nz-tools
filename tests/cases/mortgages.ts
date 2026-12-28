import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'mortgage-repayment': [
    {
      in: { loan: '500000', rate: '6', years: '30', frequency: 'monthly' },
      out: { 'Monthly repayment': '$2,997.75', 'Total interest': '$579,191' },
      why: 'Textbook table loan: 0.5% a month over 360 months has factor 0.00599551, x 500,000 = 2,997.75; x 360 - 500,000 = 579,191.',
    },
    {
      in: { loan: '52000', rate: '0', years: '10', frequency: 'weekly' },
      out: { 'Weekly repayment': '$100.00', 'Total interest': '$0' },
      why: 'No interest: 52,000 / 520 weeks = 100.',
    },
  ],
};
export default cases;
