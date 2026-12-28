import { fixed } from '../../lib/format';
import { defineTool } from '../../lib/types';

const verdict = (mm: number, flow: number, minMm: number, minFlow: number) =>
  mm >= minMm || flow >= minFlow ? 'Meets the size rule' : `Too small: needs ${minMm} mm or ${minFlow} L/s`;
export default defineTool({
  slug: 'healthy-homes-ventilation',
  category: 'renting',
  title: 'Healthy homes ventilation checker',
  summary: 'Check a rental room has enough opening window area, 5% of the floor, and that kitchen and bathroom fans are big enough.',
  keywords: ['healthy homes ventilation standard', 'openable window 5 percent floor area', 'rangehood size rental nz', 'bathroom extractor fan healthy homes'],
  inputs: {
    floor: { type: 'number', label: 'Room floor area', default: 12, min: 1, max: 1000, suffix: 'm²', help: 'Check each living room, dining room, kitchen and bedroom on its own.' },
    openable: { type: 'number', label: 'Windows and doors that open', default: 0.7, min: 0, max: 200, suffix: 'm²', help: 'Total area of the parts that open to the outside and can be fixed open.' },
    kitchenMm: { type: 'number', label: 'Kitchen fan and ducting', default: 150, min: 0, max: 1000, suffix: 'mm', help: 'Enter 0 for no fan.' },
    kitchenFlow: { type: 'number', label: 'Kitchen fan airflow', default: 0, min: 0, max: 2000, suffix: 'L/s', help: 'Enter 0 if you do not know.' },
    bathMm: { type: 'number', label: 'Bathroom fan and ducting', default: 100, min: 0, max: 1000, suffix: 'mm' },
    bathFlow: { type: 'number', label: 'Bathroom fan airflow', default: 0, min: 0, max: 2000, suffix: 'L/s', help: 'Enter 0 if you do not know.' },
  },
  how: [
    'Openable windows, doors and skylights must add up to at least 5% of the floor area of each living room, dining room, kitchen and bedroom.',
    'Fans installed after 1 July 2019 must vent outdoors. Kitchen fans need at least 150 mm diameter including ducting, or 50 litres a second. Rooms with a shower or bath need 120 mm or 25 litres a second.',
    'Older fans, continuous ventilation systems and rooms that were lawful when built can be treated differently. See the ventilation standard at Tenancy Services before you rely on this.',
  ],
  sources: ['healthy-homes-ventilation'],
  run({ floor, openable, kitchenMm, kitchenFlow, bathMm, bathFlow }) {
    const need = floor * 0.05;
    return {
      results: [
        { label: 'Opening window area needed', value: `${fixed(need)} m²` },
        { label: 'Windows', value: openable >= need - 1e-9 ? 'Meets the 5% rule' : `Short by ${fixed(need - openable)} m²` },
        { label: 'Kitchen fan', value: verdict(kitchenMm, kitchenFlow, 150, 50) },
        { label: 'Bathroom fan', value: verdict(bathMm, bathFlow, 120, 25) },
      ],
    };
  },
});
