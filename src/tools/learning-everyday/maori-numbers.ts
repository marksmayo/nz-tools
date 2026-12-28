import { num } from '../../lib/format';
import { digits, maoriNumber } from '../../lib/learning-everyday';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'maori-numbers',
  category: 'learning-everyday',
  title: 'Te reo Māori numbers',
  summary: 'Type any number from 1 to 9,999 and see it written in te reo Māori with macrons, plus how to use it for things and people.',
  keywords: ['maori numbers', 'numbers in te reo maori', 'count in maori 1 to 100', 'how to say years in maori'],
  inputs: {
    n: { type: 'number', label: 'Number', default: 2026, min: 1, max: 9_999, integer: true },
  },
  how: [
    'Tens, hundreds and thousands are built from tekau (ten), rau (hundred) and mano (thousand). Mā joins the last single digit: 25 is rua tekau mā rima. One hundred and one thousand start with kotahi, not tahi.',
    'When you count things from two to nine, put e before the number: e rua ngā pukapuka. For two to nine people use toko: tokorua. One of anything is kotahi. From ten up there is no prefix.',
    'Years are read the same way: 1998 is kotahi mano, iwa rau, iwa tekau mā waru. Dialects differ, so listen for what is used in your rohe.',
  ],
  sources: ['maori-language'],
  run({ n }) {
    const word = maoriNumber(n);
    const names = ['mano (thousands)', 'rau (hundreds)', 'tekau (tens)', 'ones'];
    const place = digits(String(n).padStart(4, '0'));
    return {
      results: [
        { label: 'In te reo Māori', value: word },
        { label: 'Counting things', value: n === 1 ? 'kotahi' : n < 10 ? `e ${word}` : word },
        { label: 'Counting people', value: n === 1 ? 'kotahi' : n < 10 ? `toko${word}` : word },
        ...(n < 10 ? [{ label: 'Order (first, second...)', value: `tua${word}` }] : []),
      ],
      tables: [
        { caption: `How ${num(n)} is built`, head: ['Place', 'Digit'], rows: names.map((name, i) => [name, String(place[i])]) },
        { caption: 'Count to ten', head: ['Number', 'Te reo Māori'], rows: Array.from({ length: 10 }, (_, i) => [String(i + 1), maoriNumber(i + 1)]) },
      ],
    };
  },
});
