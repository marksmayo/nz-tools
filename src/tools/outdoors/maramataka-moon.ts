import { addDays, diffDays, shortDate } from '../../lib/dates';
import { nextPhase, nzDate, nzStamp, nzTime } from '../../lib/outdoors';
import { defineTool, ToolError } from '../../lib/types';

const NIGHTS = ['Whiro', 'Tirea', 'Hoata', 'Ōuenuku', 'Okoro', 'Tamatea-a-ngana', 'Tamatea-kai-ariki', 'Huna', 'Ari-roa', 'Maure',
  'Māwharu', 'Ōhua', 'Hotu', 'Atua', 'Tūrū', 'Rākau-nui', 'Rākau-matohi', 'Takirau', 'Oike', 'Korekore-te-whiwhia',
  'Korekore-te-rawea', 'Korekore-hahani', 'Tangaroa-ā-mua', 'Tangaroa-ā-roto', 'Tangaroa-kiokio', 'Ōtāne', 'Ōrongonui', 'Mauri', 'Ōmutu', 'Mutuwhenua'];

export default defineTool({
  slug: 'maramataka-moon',
  category: 'outdoors',
  title: 'Maramataka night finder',
  summary: 'Find the name of the night in the Māori lunar month for any date, using a published list or the one your iwi or hapū follows.',
  keywords: ['maramataka today', 'maramataka calendar', 'māori moon calendar', 'maramataka fishing days', 'rākaunui whiro dates'],
  inputs: {
    date: { type: 'date', label: 'Date', default: 'today' },
    first: { type: 'select', label: 'First night of the month', options: { d0: 'The day of the new moon', d1: 'The day after the new moon', d2: 'Two days after, when the crescent is first seen' }, default: 'd0', help: 'Practice differs. Choose the count your people use.' },
    names: { type: 'textarea', label: 'Names of the 30 nights', default: NIGHTS.join('\n'), help: 'One name per line, in order. Replace them with your own iwi or hapū list.' },
  },
  how: [
    'Maramataka differ between iwi, hapū and places: in the names, their order, how many nights there are, and whether the month starts at the new or full moon. There is no single correct list. Local tohunga maramataka and kaumātua are the authority, and they also read the stars, tides, plants and animals.',
    'The starting list follows the one published in Te Ara, the Encyclopedia of New Zealand, adapted from names and observations made by members of Ngāti Kahungunu. We could not check every spelling, and are least sure of nights 18 to 22.',
    'The page finds the last new moon in New Zealand time and counts nights from the start you choose. A lunar month is 29 or 30 days, so in a short month the last name is not reached.',
  ],
  sources: ['te-ara', 'maori-language'],
  run({ date, first, names }) {
    const list = names.split('\n').map((n) => n.trim()).filter(Boolean);
    if (list.length !== 30) throw new ToolError(`Enter 30 names, one per line. There are ${list.length} now.`);
    const shift = Number(first.slice(1));
    const starts: string[] = [];
    // Three new moons from two months back always include the month that holds the date and the one after.
    for (let t = nzTime(addDays(date, -62), 0); starts.length < 4;) {
      t = nextPhase(t, 0);
      starts.push(addDays(nzDate(t), shift));
      t += 86_400_000;
    }
    const begin = starts.filter((s) => s <= date).pop() as string;
    const end = starts.find((s) => s > date) as string;
    const night = diffDays(begin, date);
    return {
      results: [
        { label: 'Night of the month', value: list[night] },
        { label: 'Count', value: `Night ${night + 1} of ${diffDays(begin, end)}` },
        { label: 'This month began', value: shortDate(begin) },
        { label: 'Next month begins', value: shortDate(end) },
        { label: 'Next full moon', value: nzStamp(nextPhase(nzTime(date, 0), 180)) },
      ],
      tables: [{ caption: 'Nights of this lunar month', head: ['Night', 'Date', 'Name'], rows: Array.from({ length: diffDays(begin, end) }, (_, i) => [String(i + 1), shortDate(addDays(begin, i)), list[i]]) }],
      notes: ['A name can be a day or two different from a printed maramataka, because each one chooses its own starting night. Follow your local one where they differ.', 'This does not say which nights are good for fishing or planting, because that knowledge belongs to each place.'],
    };
  },
});
