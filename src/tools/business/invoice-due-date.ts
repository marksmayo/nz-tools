import { addDays, diffDays, longDate, month, year, ymd } from '../../lib/dates';
import { nextWorkingDay } from '../../lib/business';
import { plural } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'invoice-due-date',
  category: 'business',
  title: 'Invoice due date calculator',
  summary: 'Get the exact due date for an invoice on 20th of the month following, 7, 14 or 30 day terms, with holidays handled.',
  keywords: ['20th of the month following', 'invoice due date calculator nz', 'payment terms nz', 'invoice 7 days 14 days'],
  inputs: {
    date: { type: 'date', label: 'Invoice date', default: 'today' },
    terms: {
      type: 'select', label: 'Payment terms', default: 'twentieth',
      options: { twentieth: '20th of the month following', monthEnd: 'End of the month following', days: 'Days after the invoice date' },
    },
    days: { type: 'number', label: 'Days to pay', default: 14, min: 0, max: 180, integer: true, suffix: 'days', showIf: { field: 'terms', in: ['days'] } },
    shift: { type: 'checkbox', label: 'Move weekends and public holidays to the next working day', default: false, help: 'Only if your terms say so.' },
  },
  how: [
    'The 20th of the month following means the 20th of the next calendar month, whatever day the invoice was sent. An invoice dated 1 March and one dated 31 March are both due on 20 April.',
    'Day terms count calendar days from the invoice date. National public holidays are used if you choose to move the date; regional anniversary days are not.',
  ],
  sources: ['public-holidays'],
  run({ date, terms, days, shift }) {
    const [y, m] = [year(date), month(date)];
    const plain = { twentieth: ymd(y, m + 1, 20), monthEnd: ymd(y, m + 2, 0), days: addDays(date, days) }[terms];
    const due = shift ? nextWorkingDay(plain) : plain;
    return {
      results: [
        { label: 'Due date', value: longDate(due) },
        { label: 'Time to pay', value: plural(diffDays(date, due), 'day') },
        { label: 'Overdue from', value: longDate(addDays(due, 1)) },
      ],
    };
  },
});
