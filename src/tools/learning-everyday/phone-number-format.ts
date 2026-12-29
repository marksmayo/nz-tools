import { defineTool, ToolError } from '../../lib/types';

const AREA: Record<string, string> = {
  3: 'South Island and Chatham Islands',
  4: 'Wellington, Hutt Valley, Porirua and Kāpiti Coast',
  6: "Taranaki, Whanganui, Manawatū, Hawke’s Bay, Gisborne, Wairarapa and Ōtaki",
  7: 'Waikato, Bay of Plenty, Taupō and Coromandel',
  9: 'Auckland and Northland',
};
const MOBILE: Record<string, string> = {
  20: 'Smaller mobile networks', 21: 'One NZ', 22: '2degrees', 27: 'Spark', 28: 'Smaller mobile networks', 29: 'One NZ',
};
const group = (s: string) => (s.length === 5 ? s : s.length === 8 ? `${s.slice(0, 4)} ${s.slice(4)}` : `${s.slice(0, 3)} ${s.slice(3)}`);

export default defineTool({
  slug: 'phone-number-format',
  category: 'learning-everyday',
  title: 'NZ phone number formatter',
  summary: 'Turn any New Zealand phone number into local and international +64 format, and see its region or original mobile network.',
  keywords: ['nz phone number format', 'plus 64 phone number', 'how to write nz mobile number international', 'nz area codes'],
  inputs: {
    phone: { type: 'text', label: 'Phone number', default: '021 555 0123', help: 'Any layout: 021..., +64..., 0064... or with brackets and dashes.' },
  },
  how: [
    'For the international format, drop the first 0 and put +64 in front. Someone calling from overseas dials their own exit code in place of the plus sign.',
    'The area code is one digit: 3 for the South Island, 4 for Wellington, 6 for the lower and eastern North Island, 7 for the central North Island and 9 for the north. Landlines have seven digits after it, and mobiles have six to eight after the 02x prefix.',
    'The network is the one the prefix was first given to. People can keep their number when they switch, so it may be with another company now. This checks the pattern only, not whether the number is connected.',
  ],
  run({ phone }) {
    const raw = phone.replace(/\s*(?:extension|extn?|x)\.?\s*\d+\s*$/i, '').replace(/[^\d+]/g, '');
    const n = raw.replace(/^(\+64|0064|64(?=\d{8}))0?|^0/, '');
    const free = /^(800|508|900)(\d{5,7})$/.exec(n);
    if (free) {
      const local = `0${free[1]} ${group(free[2])}`;
      return {
        results: [
          { label: 'Local format', value: local },
          { label: 'International format', value: 'Usually cannot be called from overseas' },
          { label: 'Type', value: free[1] === '900' ? 'Premium rate, the caller pays extra' : 'Freephone' },
          { label: 'Region or network', value: 'Nationwide' },
        ],
      };
    }
    const mobile = MOBILE[n.slice(0, 2)];
    if (mobile && n.length >= 8 && n.length <= 10) {
      const code = n.slice(0, 2);
      const rest = group(n.slice(2));
      return {
        results: [
          { label: 'Local format', value: `0${code} ${rest}` },
          { label: 'International format', value: `+64 ${code} ${rest}` },
          { label: 'Type', value: 'Mobile' },
          { label: 'Region or network', value: `${mobile} (first issued by)` },
          { label: 'For links and apps', value: `+64${n}` },
        ],
      };
    }
    const area = AREA[n[0]];
    if (!area || n.length !== 8) throw new ToolError('That does not look like a New Zealand number. Include the area code (such as 09) or the mobile prefix (such as 021).');
    const rest = group(n.slice(1));
    return {
      results: [
        { label: 'Local format', value: `0${n[0]} ${rest}` },
        { label: 'International format', value: `+64 ${n[0]} ${rest}` },
        { label: 'Type', value: 'Landline' },
        { label: 'Region or network', value: area },
        { label: 'For links and apps', value: `+64${n}` },
      ],
    };
  },
});
