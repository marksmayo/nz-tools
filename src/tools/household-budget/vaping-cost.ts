import { money } from '../../lib/format';
import { dollars } from '../../lib/saving-investing';
import { defineTool, type NumberField } from '../../lib/types';

const amount = (label: string, value: number, suffix: string, kind: string): NumberField =>
  ({ type: 'number', label, default: value, min: 0, max: 1000, suffix, showIf: { field: 'kind', in: [kind] } });
const ESTIMATE = 'An example price. Use what you pay.';

export default defineTool({
  slug: 'vaping-cost',
  category: 'household-budget',
  title: 'Cost of vaping calculator',
  summary: 'Add up pods or e-liquid, coils and devices to see what vaping costs you each week, each year and over five years.',
  keywords: ['cost of vaping nz', 'vape cost calculator', 'how much do i spend on vaping', 'vape pods price nz'],
  inputs: {
    kind: { type: 'select', label: 'You use', options: { pods: 'Replaceable pods', refill: 'Refillable tank and e-liquid' }, default: 'pods' },
    pods: amount('Pods used', 2, 'a week', 'pods'),
    podPrice: dollars('Price of one pod', 13, { max: 1000, help: ESTIMATE, showIf: { field: 'kind', in: ['pods'] } }),
    ml: amount('E-liquid used', 4, 'ml a day', 'refill'),
    bottle: { ...amount('Bottle size', 30, 'ml', 'refill'), min: 1 },
    bottlePrice: dollars('Price of a bottle', 25, { max: 1000, help: ESTIMATE, showIf: { field: 'kind', in: ['refill'] } }),
    coils: amount('Coils used', 2, 'a month', 'refill'),
    coilPrice: dollars('Price of a coil', 7, { max: 1000, help: ESTIMATE, showIf: { field: 'kind', in: ['refill'] } }),
    devices: { type: 'number', label: 'Devices bought', default: 2, min: 0, max: 100, suffix: 'a year' },
    devicePrice: dollars('Price of a device', 30, { max: 5000, help: ESTIMATE }),
  },
  how: [
    'Pods: pods a week x 52 x price. Refillable: e-liquid a day x 365 / bottle size x price, plus coils a month x 12 x price. Devices are added to both.',
    'If you vape to quit smoking, Quitline can help with the next step of quitting vaping: 0800 778 778 or text 4006. It is free.',
  ],
  run({ kind, pods, podPrice, ml, bottle, bottlePrice, coils, coilPrice, devices, devicePrice }) {
    const supplies = kind === 'pods' ? pods * 52 * podPrice : ((ml * 365) / bottle) * bottlePrice + coils * 12 * coilPrice;
    const year = supplies + devices * devicePrice;
    return {
      results: [
        { label: 'Cost a year', value: money(year) },
        { label: 'Cost a week', value: money(year / 52) },
        { label: 'Pods or liquid and coils', value: money(supplies) },
        { label: 'Devices', value: money(devices * devicePrice) },
        { label: 'Cost over 5 years', value: money(year * 5, 0) },
      ],
    };
  },
});
