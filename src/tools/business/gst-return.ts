import { money } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'gst-return',
  category: 'business',
  title: 'GST return calculator',
  summary: 'Work out the GST to pay or refund for a period from your sales and purchases, laid out the way the return asks for it.',
  keywords: ['gst return calculator nz', 'gst refund', 'how to fill in a gst return', 'gst to pay'],
  inputs: {
    sales: { type: 'number', label: 'Total sales and income, including GST', default: 34_500, min: 0, max: 1_000_000_000, prefix: '$' },
    zero: { type: 'number', label: 'Zero-rated sales in that total', default: 0, min: 0, max: 1_000_000_000, prefix: '$', help: 'Exports, for example.' },
    purchases: { type: 'number', label: 'Purchases and expenses, including GST', default: 11_500, min: 0, max: 1_000_000_000, prefix: '$', help: 'Only costs that had GST on them, for the business share. Leave out wages, bank fees and interest.' },
    debit: { type: 'number', label: 'Adjustments that add GST', default: 0, min: 0, max: 100_000_000, prefix: '$', help: 'GST amounts, such as private use of business assets.' },
    credit: { type: 'number', label: 'Adjustments that reduce GST', default: 0, min: 0, max: 100_000_000, prefix: '$', help: 'GST amounts, such as bad debts or GST paid to Customs.' },
  },
  how: [
    'GST on sales is 3/23 of sales that carry GST. GST on purchases is 3/23 of your GST-inclusive costs. The difference, after adjustments, is what you pay or get back.',
    'Use the payments, invoice or hybrid basis you are registered for to decide which sales and purchases belong in the period. Secondhand goods, land and imported services have extra rules.',
  ],
  sources: ['ird-gst'],
  run({ sales, zero, purchases, debit, credit }) {
    if (zero > sales) throw new ToolError('Zero-rated sales are part of total sales, so they cannot be higher.');
    const collected = ((sales - zero) * 3) / 23 + debit;
    const claimed = (purchases * 3) / 23 + credit;
    const due = collected - claimed;
    return {
      results: [
        { label: 'Result', value: `${money(Math.abs(due))} ${due < 0 ? 'refund' : 'to pay'}` },
        { label: 'GST collected on sales', value: money(collected) },
        { label: 'GST credit on purchases', value: money(claimed) },
      ],
      tables: [{
        caption: 'Working', head: ['Step', 'Amount'],
        rows: [['Total sales', money(sales)], ['Less zero-rated', money(zero)], ['Sales with GST', money(sales - zero)],
          ['GST on those sales (3/23)', money(collected - debit)], ['Plus adjustments', money(debit)], ['GST on purchases (3/23)', money(claimed - credit)], ['Plus credit adjustments', money(credit)]],
      }],
    };
  },
});
