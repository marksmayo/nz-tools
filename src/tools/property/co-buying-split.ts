import { money, pct } from '../../lib/format';
import { dollars, percent } from '../../lib/mortgages';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'co-buying-split',
  category: 'property',
  title: 'Buying with friends or family: fair split',
  summary: 'Bought a house together? Work out each person’s share and payout from their deposit and what they paid along the way.',
  keywords: ['buying a house with friends nz', 'co-ownership split', 'property sharing agreement', 'tenants in common shares calculator'],
  inputs: {
    method: { type: 'select', label: 'How to split', options: { total: 'By everything each person put in', deposit: 'Deposits back first, then the rest by repayments' }, default: 'deposit' },
    value: dollars('Sale price or value', 850_000),
    mortgage: dollars('Mortgage still owing', 480_000),
    selling: percent('Selling costs', 3, { max: 20 }),
    depositA: dollars('Person A deposit', 100_000),
    paidA: dollars('Person A repayments and costs', 60_000, { min: 1, help: 'Total paid towards the mortgage, rates and improvements.' }),
    depositB: dollars('Person B deposit', 40_000),
    paidB: dollars('Person B repayments and costs', 60_000),
    depositC: dollars('Person C deposit', 0, { help: 'Leave both at 0 if there are only two of you.' }),
    paidC: dollars('Person C repayments and costs', 0),
  },
  how: [
    'What is shared is the sale price less selling costs and the mortgage.',
    'By everything put in: each person gets the same share of the money as their share of all deposits and payments. Deposits first: everyone gets their deposit back, then what is left is shared by repayments. If there is not enough to return the deposits, each person gets back the same portion of theirs.',
    'These are two common approaches, not legal rules. Write the method into a property sharing agreement before you buy, with each person getting their own legal advice. Relationship property law can override it for couples.',
  ],
  run(v) {
    const pot = v.value * (1 - v.selling / 100) - v.mortgage;
    if (pot <= 0) throw new ToolError('Nothing is left to share after the mortgage and selling costs. Check the value and mortgage.');
    const people = [
      { name: 'Person A', deposit: v.depositA, paid: v.paidA },
      { name: 'Person B', deposit: v.depositB, paid: v.paidB },
      { name: 'Person C', deposit: v.depositC, paid: v.paidC },
    ];
    const deposits = v.depositA + v.depositB + v.depositC;
    const paid = v.paidA + v.paidB + v.paidC;
    const refund = v.method === 'total' ? 0 : Math.min(pot, deposits);
    const shares = people.map((p) => {
      const back = refund === 0 ? 0 : (refund * p.deposit) / deposits;
      const rest = v.method === 'total' ? (p.deposit + p.paid) / (deposits + paid) : p.paid / paid;
      const payout = back + (pot - refund) * rest;
      return { ...p, payout, gain: payout - p.deposit - p.paid };
    });
    return {
      results: [
        ...shares.map((p) => ({ label: `${p.name} gets`, value: money(p.payout, 0) })),
        { label: 'Money to share', value: money(pot, 0) },
      ],
      tables: [{
        caption: 'Split in detail', head: ['Owner', 'Put in', 'Gets', 'Share', 'Gain or loss'],
        rows: shares.map((p) => [p.name, money(p.deposit + p.paid, 0), money(p.payout, 0), pct((p.payout / pot) * 100, 1), money(p.gain, 0)]),
      }],
    };
  },
});
