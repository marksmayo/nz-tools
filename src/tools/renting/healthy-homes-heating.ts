import { fixed, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const LEVELS = { good: 'Well insulated, double glazed', average: 'Insulated ceiling and floor, single glazed', poor: 'Little insulation, draughty' } as const;
const FACTOR = { good: 1.2, average: 1.8, poor: 2.5 };
/** The standard does not count a fixed heater smaller than this, in kW. source: tenancy */
const SMALLEST = 1.5;

export default defineTool({
  slug: 'healthy-homes-heating',
  category: 'renting',
  title: 'Healthy homes heater size estimate',
  summary: 'Get a rough heater size in kW for a rental living room to reach 18°C, before you run the official heating assessment.',
  keywords: ['healthy homes heating calculator', 'heat pump size living room kw', 'healthy homes heater size', 'heating standard rental nz'],
  inputs: {
    length: { type: 'number', label: 'Room length', default: 6, min: 1, max: 50, suffix: 'm', help: 'Include open areas joined to the living room, such as an open-plan kitchen.' },
    width: { type: 'number', label: 'Room width', default: 5, min: 1, max: 50, suffix: 'm' },
    height: { type: 'number', label: 'Ceiling height', default: 2.4, min: 1.8, max: 10, suffix: 'm' },
    insulation: { type: 'select', label: 'Insulation', options: LEVELS, default: 'average' },
    outside: { type: 'number', label: 'Cold day outside', default: 0, min: -20, max: 25, suffix: '°C', help: 'An estimate to replace. Use a typical coldest winter morning where the house is.' },
    heater: { type: 'number', label: 'Fixed heating already there', default: 3.5, min: 0, max: 100, suffix: 'kW' },
  },
  how: [
    'Heat needed = room volume x heat loss per cubic metre per degree x the rise to 18°C. The heat loss values (1.2, 1.8 and 2.5 watts) are our rough estimates, not official figures.',
    'This is not a compliance check. The healthy homes standard needs a fixed heater that can heat the main living room to 18°C, sized with the Tenancy Services heating assessment tool, which also uses window, wall and location details.',
    'Under the standard each fixed heater must be at least 1.5 kW, so smaller answers are lifted to that. If the room needs more than 2.4 kW, an electric heater that is not a heat pump cannot be the main heater. Open fires and unflued gas heaters never count.',
  ],
  sources: ['tenancy'],
  run({ length, width, height, insulation, outside, heater }) {
    if (outside >= 18) throw new ToolError('Enter an outside temperature below 18°C, the temperature the room needs to reach.');
    const volume = length * width * height;
    const need = (level: keyof typeof FACTOR) => (volume * FACTOR[level] * (18 - outside)) / 1000;
    const kw = Math.max(SMALLEST, need(insulation));
    return {
      results: [
        { label: 'Estimated heater size', value: `${fixed(kw, 1)} kW` },
        { label: 'Room volume', value: `${num(volume, 1)} m³` },
        { label: 'Your fixed heating', value: heater >= kw ? 'Looks big enough' : `About ${fixed(kw - heater, 1)} kW short` },
      ],
      tables: [{
        caption: 'Same room, different insulation', head: ['Insulation', 'Heater size'],
        rows: (['good', 'average', 'poor'] as const).map((l) => [LEVELS[l], `${fixed(Math.max(SMALLEST, need(l)), 1)} kW`]),
      }],
    };
  },
});
