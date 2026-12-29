import { hm } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Smallest burning dose in J/m² for Fitzpatrick skin types. */
const DOSE = { i: 200, ii: 250, iii: 300, iv: 450, v: 600, vi: 1000 } as const;
const GROUND = { grass: 1, sand: 1.15, water: 1.25, snow: 1.8 } as const;

export default defineTool({
  slug: 'sunburn-time',
  category: 'outdoors',
  title: 'Sunburn time and SPF calculator',
  summary: 'See roughly how many minutes it takes to burn at a given UV index and skin type, and what sunscreen realistically adds.',
  keywords: ['sunburn time calculator', 'how long to burn uv index 12', 'spf calculator nz', 'burn time uv nz'],
  inputs: {
    uv: { type: 'number', label: 'UV index', default: 12, min: 1, max: 20, help: 'Look up today’s peak for your area. New Zealand summers reach about 12, and more in the far north.' },
    skin: { type: 'select', label: 'Skin type', options: { i: 'Always burns, never tans', ii: 'Burns easily, tans a little', iii: 'Sometimes burns, then tans', iv: 'Rarely burns, tans easily', v: 'Brown skin, very rarely burns', vi: 'Deep brown or black skin' }, default: 'ii' },
    ground: { type: 'select', label: 'Surroundings', options: { grass: 'Grass, bush or town', sand: 'Dry sand (+15%)', water: 'Sea surf and foam (+25%)', snow: 'Fresh snow (+80%)' }, default: 'grass' },
    spf: { type: 'number', label: 'Sunscreen SPF', default: 50, min: 1, max: 50, integer: true, help: 'Enter 1 for no sunscreen.' },
  },
  how: [
    'One UV index unit delivers 0.025 watts of burning UV per square metre, or 1.5 joules a minute. The burn time is the smallest dose that reddens skin (200 to 1,000 joules, by skin type) divided by that rate.',
    'The smallest doses are typical published values. Your own can be half as much, so treat the result as an upper limit and not a safe time.',
    'Most people put on far too little sunscreen, so this counts only a third of the SPF on the label. It also stops at 2 hours, when sunscreen needs putting on again.',
  ],
  sources: ['niwa'],
  run({ uv, skin, ground, spf }) {
    const bare = DOSE[skin] / (1.5 * uv * GROUND[ground]);
    const covered = Math.min(120, bare * Math.max(1, spf / 3));
    return {
      results: [
        { label: 'Skin can start to burn in', value: hm(Math.floor(bare)) },
        { label: 'With sunscreen as most people apply it', value: bare > 120 ? 'Put it on again every 2 hours' : hm(Math.floor(covered)) },
        { label: 'Sun protection', value: uv >= 3 ? 'Needed: cover up, shade, hat, sunscreen, sunglasses' : 'Usually not needed, except near snow or water' },
      ],
      notes: [
        'This is not a safe time in the sun. Skin damage and cancer risk start well before you can see any redness, whatever your skin colour.',
        'Babies, children, people taking medicines that increase sun sensitivity and people who have had skin cancer need more protection than this shows. Ask your pharmacist or doctor.',
        'Cloud lets much of the UV through, and sunscreen does not let you stay out longer safely. Use it with clothing and shade.',
      ],
    };
  },
});
