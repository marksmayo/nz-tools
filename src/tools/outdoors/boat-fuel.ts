import { fixed, money } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'boat-fuel',
  category: 'outdoors',
  title: 'Boat fuel calculator: the thirds rule',
  summary: 'Check your boat has a third of its fuel to get out, a third to get back and a third in reserve, and see how far you can go.',
  keywords: ['boat fuel calculator', 'boat fuel thirds rule', 'one third out one third back', 'outboard fuel use nz'],
  inputs: {
    distance: { type: 'number', label: 'Distance out', default: 10, min: 0.1, max: 500, suffix: 'nautical miles', help: 'Include the running around you do while fishing.' },
    speed: { type: 'number', label: 'Cruising speed', default: 18, min: 1, max: 80, suffix: 'knots' },
    burn: { type: 'number', label: 'Fuel use at that speed', default: 25, min: 0.5, max: 1000, suffix: 'litres an hour', help: 'Estimate. Use your own log or the motor maker’s figure.' },
    rough: { type: 'number', label: 'Extra fuel for a rough trip home', default: 20, min: 0, max: 200, suffix: '%', help: 'Estimate. Wind against tide can use far more.' },
    aboard: { type: 'number', label: 'Usable fuel on board', default: 60, min: 0, max: 5000, suffix: 'litres', help: 'Do not count what the pickup cannot reach at the bottom of the tank.' },
    price: { type: 'number', label: 'Fuel price', default: 3, min: 0, max: 20, prefix: '$', suffix: 'a litre', help: 'Estimate to replace.' },
  },
  how: ['The trip home is worked out with your rough-water allowance, because conditions often get worse. Each third must cover that bigger leg, so the fuel to carry is three times it.', 'The furthest you should go is where the trip home would use one third of the fuel on board.'],
  run({ distance, speed, burn, rough, aboard, price }) {
    const perNm = burn / speed;
    const back = perNm * (1 + rough / 100);
    const need = distance * back * 3;
    const short = need - aboard;
    return {
      results: [
        { label: 'Fuel to carry', value: `${fixed(need, 1)} L` },
        { label: 'Enough on board', value: short > 1e-9 ? `No, add ${fixed(short, 1)} L` : 'Yes' },
        { label: 'Fuel for the trip out', value: `${fixed(distance * perNm, 1)} L` },
        { label: 'Fuel for the trip home', value: `${fixed(distance * back, 1)} L` },
        { label: 'Furthest out on your fuel', value: `${fixed(aboard / 3 / back, 1)} nm` },
        { label: 'Likely fuel cost', value: money(distance * (perNm + back) * price) },
      ],
      notes: ['The skipper is responsible for having enough fuel. Turn back early if the weather, sea or motor changes.', 'Take lifejackets for everyone, two ways to call for help, and tell someone when you will be back. This tool does not check the weather, bar crossings or your boat.'],
    };
  },
});
