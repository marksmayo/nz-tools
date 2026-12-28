import { sum } from '../../lib/family-benefits';
import { money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'funeral-cost',
  category: 'family-benefits',
  title: 'Funeral cost planner',
  summary: 'Add up funeral, burial or cremation costs and see what is left to pay after a Work and Income or ACC grant.',
  keywords: ['funeral cost nz', 'winz funeral grant', 'acc funeral grant', 'cremation cost nz'],
  inputs: {
    director: { type: 'number', label: 'Funeral director and care', default: 4500, min: 0, max: 200_000, prefix: '$', help: 'All costs are estimates to replace. Funeral directors must be able to give you an itemised quote.' },
    casket: { type: 'number', label: 'Casket or urn', default: 1800, min: 0, max: 200_000, prefix: '$' },
    farewell: { type: 'number', label: 'Burial plot and fees, or cremation', default: 1200, min: 0, max: 200_000, prefix: '$', help: 'Cremation is usually far cheaper than a council burial plot.' },
    service: { type: 'number', label: 'Venue, celebrant, notices and flowers', default: 1200, min: 0, max: 200_000, prefix: '$' },
    food: { type: 'number', label: 'Catering or tangihanga costs', default: 800, min: 0, max: 200_000, prefix: '$' },
    help: { type: 'select', label: 'Grant', options: { none: 'No grant', wi: 'Work and Income Funeral Grant', acc: 'ACC funeral grant (death from an accident)' }, default: 'none' },
    wi: { type: 'number', label: 'Work and Income grant', default: 2697.43, min: 0, max: 20_000, prefix: '$', help: 'The reported maximum from 1 April 2026. It is income and asset tested, so you may get less.', showIf: { field: 'help', in: ['wi'] } },
    acc: { type: 'number', label: 'ACC grant', default: 7491.95, min: 0, max: 50_000, prefix: '$', help: 'An older published figure used as an estimate. Ask ACC for the current maximum.', showIf: { field: 'help', in: ['acc'] } },
    funds: { type: 'number', label: 'Estate, insurance or prepaid funeral', default: 3000, min: 0, max: 1_000_000, prefix: '$' },
  },
  how: [
    'Costs are added up, then the grant and any money set aside come off. A grant is not counted beyond the total cost.',
    'Work and Income looks at the money available from the estate and the family before it decides. ACC pays when the death was caused by an accident it covers. Apply before you commit to costs if you can, and ask about payment plans.',
    'Whoever signs the funeral agreement is responsible for the bill.',
  ],
  sources: ['wi-funeral'],
  run({ director, casket, farewell, service, food, help, wi, acc, funds }) {
    const items: [string, number][] = [
      ['Funeral director', director], ['Casket or urn', casket], ['Burial or cremation', farewell], ['Service', service], ['Catering', food],
    ];
    const total = sum(items.map(([, v]) => v));
    const grant = Math.min(total, { none: 0, wi, acc }[help]);
    return {
      results: [
        { label: 'Left for family to pay', value: money(Math.max(0, total - grant - funds), 0) },
        { label: 'Total cost', value: money(total, 0) },
        { label: 'Grant counted', value: money(grant) },
        { label: 'Money left over', value: money(Math.max(0, grant + funds - total), 0) },
      ],
      tables: [{ caption: 'Costs', head: ['Item', 'Cost'], rows: items.map(([n, v]) => [n, money(v, 0)]) }],
    };
  },
});
