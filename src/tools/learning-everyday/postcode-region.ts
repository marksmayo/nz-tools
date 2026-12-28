import { defineTool, ToolError } from '../../lib/types';

/** First two digits, inclusive: from, to, region, familiar places. */
const AREAS: [number, number, string, string][] = [
  [1, 1, 'Northland', 'Whangārei'], [2, 2, 'Northland', 'Kerikeri, Paihia, Kawakawa'], [3, 3, 'Northland', 'Dargaville'],
  [4, 4, 'Northland', 'Kaitaia, Kaikohe'], [5, 5, 'Northland', 'Maungaturoto, Mangawhai'],
  [6, 7, 'Auckland', 'West Auckland and North Shore'], [8, 9, 'Auckland', 'Helensville, Kumeū, Warkworth, Wellsford, Hibiscus Coast'],
  [10, 14, 'Auckland', 'Central Auckland and the isthmus'], [20, 26, 'Auckland and northern Waikato', 'Howick, Manukau, Papakura, Pukekohe, Tuakau'],
  [30, 30, 'Bay of Plenty', 'Rotorua'], [31, 31, 'Bay of Plenty', 'Tauranga, Whakatāne, Ōpōtiki'], [32, 32, 'Waikato', 'Hamilton'],
  [33, 34, 'Waikato', 'Taupō, Morrinsville, Te Aroha, Matamata, Cambridge, Tokoroa'], [35, 36, 'Waikato', 'Thames, Whitianga, Paeroa, Waihī'],
  [37, 39, 'Waikato and King Country', 'Huntly, Ngāruawāhia, Te Awamutu, Te Kūiti, Taumarunui'],
  [40, 40, 'Gisborne', 'Gisborne'], [41, 42, "Hawke's Bay", 'Napier, Hastings, Wairoa, Waipukurau'], [43, 43, 'Taranaki', 'New Plymouth, Stratford'],
  [44, 44, 'Manawatū', 'Palmerston North'], [45, 45, 'Whanganui', 'Whanganui'], [46, 46, 'South Taranaki and Ruapehu', 'Hāwera, Ōhakune'],
  [47, 49, 'Manawatū, Rangitīkei and Tararua', 'Feilding, Marton, Taihape, Foxton, Dannevirke'],
  [50, 53, 'Wellington', 'Hutt Valley, Porirua, Paraparaumu'], [55, 55, 'Horowhenua and Ōtaki', 'Levin, Ōtaki'],
  [57, 58, 'Wairarapa', 'Masterton, Greytown, Martinborough'], [60, 69, 'Wellington', 'Wellington city'],
  [70, 71, 'Nelson and Tasman', 'Nelson, Richmond, Motueka, Tākaka'], [72, 72, 'Marlborough', 'Blenheim, Picton'],
  [73, 77, 'Canterbury', 'Kaikōura, Rangiora, Rolleston, Lincoln, Akaroa, Ashburton'], [78, 78, 'West Coast', 'Greymouth, Hokitika, Westport'],
  [79, 79, 'South Canterbury', 'Timaru, Geraldine, Waimate, Twizel'], [80, 88, 'Canterbury', 'Christchurch, Lyttelton'],
  [89, 89, 'Canterbury and Chatham Islands', 'Lyttelton Harbour bays, Chatham Islands'],
  [90, 91, 'Otago', 'Dunedin, Mosgiel'], [92, 92, 'Otago', 'Balclutha, Milton'], [93, 93, 'Otago', 'Queenstown, Wānaka, Cromwell, Alexandra'],
  [94, 94, 'Otago', 'Oamaru'], [95, 95, 'Otago', 'Lawrence, Tapanui'], [96, 97, 'Southland', 'Te Anau, Winton, Gore'], [98, 98, 'Southland', 'Invercargill, Bluff, Stewart Island'],
];
const two = (n: number) => String(n).padStart(2, '0');

export default defineTool({
  slug: 'postcode-region',
  category: 'learning-everyday',
  title: 'NZ postcode region finder',
  summary: 'Enter a New Zealand postcode to see which region and towns it covers, from Northland at 01 to Southland at 98.',
  keywords: ['nz postcode regions', 'what area is postcode 3110', 'nz postcode map', 'postcode lookup new zealand'],
  inputs: {
    postcode: { type: 'text', label: 'Postcode', default: '3110', help: 'Four digits, including any 0 at the front.' },
  },
  how: [
    'New Zealand postcodes have four digits and run roughly north to south. The first two give the area. The last two give the suburb, rural delivery route, or PO Box and private bag lobby.',
    'This is a guide to the area only, built from well-known town postcodes, and edges between areas are blurred. It does not check that the full postcode is in use. For the postcode of an address, use the NZ Post Postcode Finder.',
  ],
  sources: ['nzpost'],
  run({ postcode }) {
    const code = postcode.trim();
    if (!/^\d{4}$/.test(code)) throw new ToolError('A New Zealand postcode has four digits, such as 0110 or 6011.');
    const n = Number(code.slice(0, 2));
    const area = AREAS.find(([from, to]) => n >= from && n <= to);
    if (!area) throw new ToolError(`We have no area for postcodes starting with ${two(n)}. Check the number.`);
    return {
      results: [
        { label: 'Region', value: area[2] },
        { label: 'Places include', value: area[3] },
        { label: 'Island', value: n >= 70 ? (n === 89 ? 'South Island or Chatham Islands' : 'South Island') : 'North Island' },
      ],
      tables: [{ caption: 'All areas', head: ['Starts with', 'Region', 'Places'], rows: AREAS.map(([a, b, r, p]) => [a === b ? two(a) : `${two(a)} to ${two(b)}`, r, p]) }],
    };
  },
});
