import { fixed, money, num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Rough whole weights in kg. Estimates. */
const WHOLE = { redHind: 90, redStag: 150, sikaHind: 45, sikaStag: 75, fallowDoe: 40, fallowBuck: 65, whitetailDoe: 40, whitetailBuck: 55 } as const;

export default defineTool({
  slug: 'hunting-meat-yield',
  category: 'outdoors',
  title: 'Venison yield calculator',
  summary: 'Estimate how much boneless venison you will get from a red, sika, fallow or whitetail deer, and how many meals it makes.',
  keywords: ['venison yield calculator', 'how much meat from a deer nz', 'red deer carcass weight', 'sika deer meat yield'],
  inputs: {
    animal: { type: 'select', label: 'Deer', options: { redHind: 'Red hind (about 90 kg whole)', redStag: 'Red stag (about 150 kg whole)', sikaHind: 'Sika hind (about 45 kg whole)', sikaStag: 'Sika stag (about 75 kg whole)', fallowDoe: 'Fallow doe (about 40 kg whole)', fallowBuck: 'Fallow buck (about 65 kg whole)', whitetailDoe: 'Whitetail doe (about 40 kg whole)', whitetailBuck: 'Whitetail buck (about 55 kg whole)', whole: 'I know the whole weight', gutted: 'I know the gutted weight' }, default: 'redHind' },
    weight: { type: 'number', label: 'Weight', default: 60, min: 5, max: 500, suffix: 'kg', showIf: { field: 'animal', in: ['whole', 'gutted'] } },
    dress: { type: 'number', label: 'Gutted weight as a share of whole weight', default: 75, min: 40, max: 90, suffix: '%', help: 'Estimate.' },
    meat: { type: 'number', label: 'Boneless meat as a share of gutted weight', default: 48, min: 20, max: 70, suffix: '%', help: 'Two United States studies of whitetail and mule deer found about 48%. New Zealand animals may differ.' },
    loss: { type: 'number', label: 'Lost to shot damage and trim', default: 10, min: 0, max: 90, suffix: '%', help: 'Estimate.' },
    serve: { type: 'number', label: 'Raw meat per serving', default: 150, min: 50, max: 1000, suffix: 'g' },
    price: { type: 'number', label: 'What you would pay for the meat', default: 25, min: 0, max: 200, prefix: '$', suffix: 'a kg', help: 'Estimate to replace.' },
  },
  how: [
    'Gutted weight is the whole weight multiplied by your gutted share. Boneless meat is then taken as a share of gutted weight, less what is lost to shot damage and trimming.',
    'The 48% starting value comes from Ohio and Wyoming studies. The whole weights by species are rough estimates, because we found no confirmed New Zealand figures. Weigh your animal if you can.',
  ],
  run({ animal, weight, dress, meat, loss, serve, price }) {
    const gutted = animal === 'gutted' ? weight : ((animal === 'whole' ? weight : WHOLE[animal]) * dress) / 100;
    const kg = gutted * (meat / 100) * (1 - loss / 100);
    return {
      results: [
        { label: 'Boneless venison', value: `${fixed(kg, 1)} kg` },
        { label: 'Servings', value: num(Math.floor((kg * 1000) / serve + 1e-9), 0) },
        { label: 'Gutted weight', value: `${fixed(gutted, 1)} kg` },
        { label: 'Worth about', value: money(kg * price, 0) },
      ],
      notes: ['Age, season, sex and condition change the weight a lot. If you only carry out back legs and back steaks, expect well under the full figure.', 'Check that no pesticide operations have been run where you hunt before eating wild meat. You cannot sell recreationally hunted meat.', 'Identify your target beyond all doubt and carry the right hunting permit.'],
    };
  },
});
