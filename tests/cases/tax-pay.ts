import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'paye-calculator': [
    {
      in: { pay: '70000', period: 'annual', kiwisaver: '3.5', loan: 'true' },
      out: { 'Take-home pay each year': '$47,599.86', 'Take-home pay each week': '$915.38' },
      why: 'Tax 1,638 + 6,632.50 + 4,950 = 13,220.50; ACC 1,225; KiwiSaver 2,450; loan (70,000 - 24,128) x 12% = 5,504.64. 13,220.50 + 1,225 + 2,450 + 5,504.64 = 22,400.14, leaving 47,599.86.',
    },
    {
      in: { pay: '0', kiwisaver: '0' },
      out: { 'Take-home pay each year': '$0.00', 'Share of pay kept': '0%' },
      why: 'No pay, no deductions.',
    },
  ],
};
export default cases;
