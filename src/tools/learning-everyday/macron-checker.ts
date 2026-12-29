import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Words whose plain spelling has one clear form with macrons. */
const WORDS = `Māori Pākehā whānau hapū kūmara hāngī tūī kākāpō kererū kōwhai pūkeko pōhutukawa mānuka kānuka tōtara pūriri pūhā
kōrero kāwanatanga tūrangawaewae mātauranga rūnanga kōhanga pōwhiri pāua pēpi ngā Ngāi Ngāti Ngāpuhi Tūhoe Kīngitanga
Tāwhirimātea Papatūānuku pūtea hīkoi mōrena kāore pānui rāhui wētā tīeke pīwakawaka kōkako kārearea kōtare kōtuku kākāriki takahē
hāpuku kōkopu īnanga mōhio tūmeke kōhatu
Taupō Whangārei Whakatāne Ōpōtiki Ōtaki Ōhakune Tūrangi Wānaka Hāwea Kaikōura Paekākāriki Kāpiti Pāuatahanui Ōrewa Kūiti Ōtorohanga
Ngāruawāhia Tākaka Manawatū Rangitīkei Ōhope Waitematā Māngere Ōrākei Ōtāhuhu Ōtara Tāmaki Ōtautahi Ōtepoti Pōneke Whangamatā Kāwhia
Pāpāmoa Maketū Hāwera Pātea Ōpunake Ōkārito Manapōuri Waitākere Whangaparāoa Kāingaroa Ōtākou`.split(/\s+/);
const plain = (s: string) => s.normalize('NFD').replace(/\u0304/g, '').normalize('NFC');
const LOOKUP = new Map(WORDS.map((w) => [plain(w).toLowerCase(), w.toLowerCase()]));

export default defineTool({
  slug: 'macron-checker',
  category: 'learning-everyday',
  title: 'Macron helper',
  summary: 'Paste some writing and add the missing macrons (tohutō) to common Māori words and New Zealand place names.',
  keywords: ['add macrons to maori words', 'maori macron checker', 'how to spell taupo with macron', 'tohuto'],
  inputs: {
    text: { type: 'textarea', label: 'Your text', default: 'Kia ora. We drove from Whangarei to Taupo for a hangi with the whanau.' },
  },
  how: [
    `Each word is looked up in a built-in list of ${WORDS.length} common words and place names. If yours is written without macrons, they are added and your capitals are kept. Words not in the list are left alone.`,
    'A macron marks a long vowel and can change the meaning, so this list leaves out words that are correct both ways, such as wahine (woman) and wāhine (women), tangata (person) and tāngata (people), kainga (eaten) and kāinga (home). Check those by hand in Te Aka.',
    'Names of people and organisations may choose not to use macrons, and some iwi write double vowels instead, as in Waikato-Tainui. Follow the spelling they use.',
  ],
  sources: ['maori-language', 'linz'],
  run({ text }) {
    const fixes = new Map<string, string>();
    let count = 0;
    // Some apps store ō as o plus a separate macron. NFC joins them, so the word is seen as already correct.
    const out = text.normalize('NFC').replace(/\p{L}+/gu, (word) => {
      const right = LOOKUP.get(plain(word).toLowerCase());
      if (right === undefined || right === word.toLowerCase()) return word;
      const letters = [...plain(word)];
      const fixed = [...right].map((c, i) => (letters[i] === letters[i].toLowerCase() ? c : c.toUpperCase())).join('');
      fixes.set(word, fixed);
      count++;
      return fixed;
    });
    return {
      results: [
        { label: 'Corrected text', value: out },
        { label: 'Words fixed', value: num(count) },
      ],
      tables: count > 0 ? [{ caption: 'Changes', head: ['You wrote', 'With macrons'], rows: [...fixes].map(([a, b]) => [a, b]) }] : [],
      notes: ['To type a macron on Windows or Mac, add the Māori keyboard. On a phone, press and hold the vowel.'],
    };
  },
});
