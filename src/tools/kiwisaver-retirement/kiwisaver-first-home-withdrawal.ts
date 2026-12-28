import { addMonths, shortDate } from '../../lib/dates';
import { money, pct } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

/** source: ird-kiwisaver-first-home */
const MUST_STAY = 1_000;

export default defineTool({
  slug: 'kiwisaver-first-home-withdrawal',
  category: 'kiwisaver-retirement',
  title: 'KiwiSaver first-home withdrawal calculator',
  summary: 'Check how much KiwiSaver you can take out for a first home, when you qualify, and the deposit it gives you.',
  keywords: ['kiwisaver first home withdrawal', 'use kiwisaver for house deposit', 'how much kiwisaver can i withdraw', 'first home buyer nz'],
  inputs: {
    balance: { type: 'number', label: 'KiwiSaver balance', default: 45_000, min: 0, max: 10_000_000, prefix: '$' },
    australian: { type: 'number', label: 'Part that came from Australian super', default: 0, min: 0, max: 10_000_000, prefix: '$', help: 'This part has to stay in.' },
    joined: { type: 'date', label: 'Date you joined KiwiSaver', default: '2020-04-01' },
    settle: { type: 'date', label: 'Date you plan to withdraw', default: 'today' },
    live: { type: 'checkbox', label: 'I plan to live in the home', default: true },
    owned: { type: 'checkbox', label: 'I have owned a home before', default: false },
    other: { type: 'number', label: 'Other savings for the deposit', default: 20_000, min: 0, max: 100_000_000, prefix: '$', help: 'Include a partner’s withdrawal here.' },
    price: { type: 'number', label: 'Home price', default: 700_000, min: 1, max: 100_000_000, prefix: '$' },
  },
  how: [
    'After three years as a member you can take out your own, your employer’s and the government’s contributions, plus returns. At least $1,000 must stay in, along with anything moved from an Australian super scheme.',
    'You must be buying to live there, not to rent out, and must not have made a first-home withdrawal before. People who have owned a home before may still qualify through Kāinga Ora if they are in the same position as a first-home buyer.',
    'Laws to widen the rules for farm buyers and people in employer housing were announced in 2026 and are not included. Apply to your provider at least a few weeks before the deposit or settlement date.',
  ],
  sources: ['ird-kiwisaver-first-home'],
  run({ balance, australian, joined, settle, live, owned, other, price }) {
    if (!live) throw new ToolError('You can only make a first-home withdrawal for a home you plan to live in.');
    const from = addMonths(joined, 36);
    const ready = settle >= from;
    const available = Math.max(0, balance - australian - MUST_STAY);
    const out = ready ? available : 0;
    const deposit = out + other;
    return {
      results: [
        { label: 'You can withdraw', value: money(out) },
        { label: 'Stays in KiwiSaver', value: money(balance - out) },
        { label: 'Three years is up on', value: shortDate(from) },
        { label: 'Total deposit', value: money(deposit) },
        { label: 'Deposit as a share of the price', value: pct((deposit / price) * 100, 1) },
        { label: 'Short of a 20% deposit by', value: money(Math.max(0, price * 0.2 - deposit)) },
      ],
      notes: [
        ...(ready ? [] : [`You have not been a member for three years on that date. Once you have, ${money(available)} of today’s balance would be available.`]),
        ...(owned ? ['Because you have owned a home before, you need a letter from Kāinga Ora before your provider can approve the withdrawal.'] : []),
      ],
    };
  },
});
