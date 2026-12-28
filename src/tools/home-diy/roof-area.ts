import { fixed, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'roof-area',
  category: 'home-diy',
  title: 'Roof area and pitch calculator',
  summary: 'Turn a building footprint and roof pitch into real roof area, ridge height, sheet length and number of roofing sheets.',
  keywords: ['roof area calculator', 'roof pitch calculator degrees', 'how many roofing sheets', 'corrugated iron roof calculator'],
  inputs: {
    length: { type: 'number', label: 'Length along the ridge', default: 12, min: 0.5, max: 200, suffix: 'm', help: 'Include the overhang at each end.' },
    span: { type: 'number', label: 'Width across the roof', default: 8, min: 0.5, max: 100, suffix: 'm', help: 'Include the eaves on both sides.' },
    type: { type: 'select', label: 'Roof shape', options: { gable: 'Gable (two slopes)', skillion: 'Skillion or lean-to (one slope)' }, default: 'gable' },
    pitch: { type: 'number', label: 'Pitch', default: 15, min: 1, max: 70, suffix: 'degrees' },
    cover: { type: 'number', label: 'Cover width of a sheet', default: 762, min: 200, max: 1200, suffix: 'mm', help: '762 mm is common for corrugated steel. Check your profile.' },
    waste: { type: 'number', label: 'Allowance for waste', default: 5, min: 0, max: 50, suffix: '%' },
  },
  how: [
    'Each slope is its flat width divided by the cosine of the pitch. Roof area is slope length x ridge length x number of slopes.',
    'Sheets run from ridge to eave, so you need the ridge length divided by the cover width, rounded up, for each slope. A simple hip roof with the same pitch and footprint has the same area but needs angled cuts and more waste.',
  ],
  run({ length, span, type, pitch, cover, waste }) {
    const slopes = type === 'gable' ? 2 : 1;
    const flat = span / slopes;
    const angle = (pitch * Math.PI) / 180;
    const slope = flat / Math.cos(angle);
    const sheets = up((length * 1000) / cover) * slopes;
    return {
      results: [
        { label: 'Roof area', value: `${fixed(slope * length * slopes, 1)} m²` },
        { label: 'Rise', value: `${fixed(flat * Math.tan(angle))} m` },
        { label: 'Length of each slope', value: `${fixed(slope)} m` },
        { label: 'Sheets', value: `${num(sheets)} at ${fixed(slope)} m` },
        { label: 'Roofing to order', value: `${fixed(sheets * slope * (1 + waste / 100), 1)} m` },
        { label: 'Pitch as a ratio', value: `1 in ${fixed(1 / Math.tan(angle), 1)}` },
      ],
      notes: ['Add for gutter overhang, ridging, flashings, valleys and skylights. Every roofing profile has a lowest pitch it can be used at.', 'Falls from roofs kill and injure people every year. Use edge protection or scaffolding, or get a roofer.'],
    };
  },
});
