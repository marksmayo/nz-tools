import { hm, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const CHARGERS = { plug: 1.8, plug15: 3, wall: 7.4, three: 11, dc50: 50, dc150: 150, dc300: 300 } as const;
const NAMES = {
  plug: 'Normal three-pin plug, 8 amps (1.8 kW)', plug15: 'Caravan-style 16 amp plug (3 kW)', wall: 'Home wall charger (7.4 kW)',
  three: 'Three-phase charger (11 kW)', dc50: 'Public fast charger (50 kW)', dc150: 'Public fast charger (150 kW)', dc300: 'Public fast charger (300 kW)',
} as const;

export default defineTool({
  slug: 'ev-charging-time',
  category: 'driving',
  title: 'EV charging time calculator',
  summary: 'Estimate how long your EV takes to charge on a three-pin plug, wall box or fast charger, with the slow-down above 80%.',
  keywords: ['ev charging time calculator', 'how long to charge an ev at home nz', 'fast charger time 20 to 80'],
  inputs: {
    battery: { type: 'number', label: 'Usable battery size', default: 60, min: 1, max: 250, suffix: 'kWh' },
    from: { type: 'number', label: 'Charge from', default: 20, min: 0, max: 99, suffix: '%' },
    to: { type: 'number', label: 'Charge to', default: 80, min: 1, max: 100, suffix: '%' },
    charger: { type: 'select', label: 'Charger', options: NAMES, default: 'wall' },
    ac: { type: 'number', label: 'Car\'s AC limit', default: 7.4, min: 1, max: 44, suffix: 'kW', help: 'The size of the onboard charger, used for plugs and wall chargers.' },
    dc: { type: 'number', label: 'Car\'s average fast charging speed', default: 80, min: 10, max: 400, suffix: 'kW', help: 'The average from 10% to 80%, which is lower than the advertised peak.' },
  },
  how: ['Power is the lower of what the charger supplies and what the car accepts. Plugs and wall chargers lose about 10% on the way to the battery.', 'On fast chargers, charging above 80% is counted at half speed because the car slows down to protect the battery. This is an estimate: cold batteries and shared chargers are slower.'],
  run({ battery, from, to, charger, ac, dc }) {
    if (from >= to) throw new ToolError('The level you charge to must be higher than the level you start from.');
    const minutes = (key: keyof typeof CHARGERS) => {
      const kw = CHARGERS[key];
      if (kw < 50) return ((battery * (to - from)) / 100 / (Math.min(kw, ac) * 0.9)) * 60;
      const above = Math.max(0, to - Math.max(from, 80));
      return ((battery * (to - from + above)) / 100 / Math.min(kw, dc)) * 60;
    };
    return {
      results: [
        { label: 'Charging time', value: hm(minutes(charger)) },
        { label: 'Energy added', value: `${num((battery * (to - from)) / 100, 1)} kWh` },
        { label: 'Average rate into the battery', value: `${num((battery * (to - from) * 0.6) / minutes(charger), 1)} kW` },
      ],
      tables: [{ caption: 'The same charge on other chargers', head: ['Charger', 'Time'], rows: (Object.keys(CHARGERS) as (keyof typeof CHARGERS)[]).map((k) => [NAMES[k], hm(minutes(k))]) }],
      notes: ['Do not use extension leads or multi-boxes. Have an electrician check the socket if you charge from a plug every night.'],
    };
  },
});
