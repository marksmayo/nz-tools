import { fixed, money, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'curtain-calculator',
  category: 'home-diy',
  title: 'Curtain fabric calculator',
  summary: 'Work out how many metres of fabric to buy for curtains, from track width, drop, fullness, hems and pattern repeat.',
  keywords: ['curtain fabric calculator nz', 'how much fabric for curtains', 'curtain fullness calculator', 'curtain drops'],
  inputs: {
    track: { type: 'number', label: 'Track or rod width', default: 200, min: 20, max: 2000, suffix: 'cm', help: 'Go past the window by 15 cm or more each side to keep heat in.' },
    drop: { type: 'number', label: 'Finished drop', default: 220, min: 20, max: 1000, suffix: 'cm', help: 'From the track to where the curtain ends. Floor length is warmest.' },
    fullness: { type: 'number', label: 'Fullness', default: 2, min: 1, max: 4, suffix: 'times the track', help: 'About 2 for pencil pleat, 2.2 for wave and 1.5 for tab tops.' },
    fabric: { type: 'number', label: 'Fabric width', default: 140, min: 50, max: 400, suffix: 'cm' },
    hems: { type: 'number', label: 'Heading and hems for each drop', default: 30, min: 0, max: 100, suffix: 'cm' },
    repeat: { type: 'number', label: 'Pattern repeat', default: 0, min: 0, max: 200, suffix: 'cm', help: 'Enter 0 for plain fabric.' },
    price: { type: 'number', label: 'Fabric price', default: 45, min: 0, max: 1000, prefix: '$', suffix: 'a metre', help: 'Estimate to replace.' },
  },
  how: [
    'The number of fabric widths is the track width x fullness divided by the fabric width, rounded up. Each width is cut to the drop plus hems, rounded up to a whole pattern repeat.',
    'Side hems and joins come out of the fullness. For wide fabric that is used sideways, ask the shop.',
  ],
  run({ track, drop, fullness, fabric, hems, repeat, price }) {
    const widths = up((track * fullness) / fabric);
    const cut = repeat === 0 ? drop + hems : up((drop + hems) / repeat) * repeat;
    const metres = (widths * cut) / 100;
    return {
      results: [
        { label: 'Fabric to buy', value: `${fixed(metres)} m` },
        { label: 'Fabric widths', value: num(widths) },
        { label: 'Cut length of each width', value: `${num(cut)} cm` },
        { label: 'Actual fullness', value: `${fixed((widths * fabric) / track, 1)} times` },
        { label: 'Fabric cost', value: money(metres * price) },
      ],
      notes: ['Allow the same amount again for lining, less the pattern repeat. Tape, thread, hooks and making are not included.', 'For a pair of curtains an odd number of widths means splitting one down the middle.'],
    };
  },
});
