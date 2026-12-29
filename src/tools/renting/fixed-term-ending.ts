import { addDays, longDate } from '../../lib/dates';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'fixed-term-ending',
  category: 'renting',
  title: 'Fixed-term tenancy end notice window',
  summary: 'Find the window, 90 to 21 days before a fixed term ends, when notice stops it rolling into a periodic tenancy.',
  keywords: ['fixed term tenancy ending nz', 'fixed term notice 90 to 21 days', 'fixed term becomes periodic', 'end of lease notice nz'],
  inputs: {
    end: { type: 'date', label: 'Last day of the fixed term', default: '2027-03-31' },
    today: { type: 'date', label: 'Check on', default: 'today' },
  },
  how: [
    'A fixed term of more than 90 days becomes periodic when it ends unless the landlord or tenant gives written notice between 90 and 21 days before the end date, or both agree to something else. No reason is needed.',
    'Shorter fixed terms end on their end date. Allow extra days if notice is posted or left in a letterbox. Neither side can normally end a fixed term early with this notice.',
  ],
  sources: ['tenancy'],
  run({ end, today }) {
    const opens = addDays(end, -TENANCY.fixedTermOpens);
    const closes = addDays(end, -TENANCY.fixedTermCloses);
    const status = today > end ? 'Term has ended: now periodic unless notice was given' : today < opens ? 'Too early to give notice' : today > closes ? 'Window closed, both sides must agree' : 'Window is open now';
    return {
      results: [
        { label: 'Give notice no later than', value: longDate(closes) },
        { label: 'Notice window opens', value: longDate(opens) },
        { label: 'Status on the day you chose', value: status },
        { label: 'Becomes periodic from, if nobody acts', value: longDate(addDays(end, 1)) },
      ],
    };
  },
});
