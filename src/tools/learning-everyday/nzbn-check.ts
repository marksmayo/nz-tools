import { digits } from '../../lib/learning-everyday';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'nzbn-check',
  category: 'learning-everyday',
  title: 'NZBN checker',
  summary: 'Check a 13 digit New Zealand Business Number for typing mistakes using its GS1 check digit, before you put it on an invoice.',
  keywords: ['nzbn check', 'new zealand business number format', 'nzbn check digit', 'is this nzbn valid'],
  inputs: {
    nzbn: { type: 'text', label: 'NZBN', default: '9429000000109', help: '13 digits starting with 94. The example is made up. Spaces are fine.' },
  },
  how: [
    'An NZBN is a 13 digit GS1 global location number that starts with 94, the GS1 prefix for New Zealand. The first 12 digits are multiplied by 1 and 3 in turn and added up. The last digit is whatever brings that total up to the next multiple of 10.',
    'A pass only means the number is well formed. It does not prove that it has been issued or which business it belongs to. Search the free NZBN register for that.',
  ],
  sources: ['nzbn'],
  run({ nzbn }) {
    const n = nzbn.replace(/[\s-]/g, '');
    if (!/^\d{13}$/.test(n)) throw new ToolError('An NZBN has exactly 13 digits.');
    const d = digits(n);
    const sum = d.slice(0, 12).reduce((t, x, i) => t + x * (i % 2 === 0 ? 1 : 3), 0);
    const expected = (10 - (sum % 10)) % 10;
    const nz = n.startsWith('94');
    return {
      results: [
        { label: 'Result', value: expected !== d[12] ? 'Fails: the check digit is wrong' : nz ? 'Passes: well formed' : 'Fails: an NZBN starts with 94' },
        { label: 'Last digit should be', value: String(expected) },
        { label: 'Weighted total', value: String(sum) },
        { label: 'Starts with 94', value: nz ? 'Yes' : 'No' },
      ],
    };
  },
});
