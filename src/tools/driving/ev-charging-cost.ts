import { EV_USE, HOME_POWER } from '../../lib/driving';
import { money, num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'ev-charging-cost',
  category: 'driving',
  title: 'EV charging cost calculator',
  summary: 'Find what it costs to charge your EV from one battery level to another at home, on a night rate or at a public charger.',
  keywords: ['cost to charge ev nz', 'ev charging cost at home', 'public ev charger price nz'],
  inputs: {
    battery: { type: 'number', label: 'Usable battery size', default: 60, min: 1, max: 250, suffix: 'kWh' },
    from: { type: 'number', label: 'Charge from', default: 20, min: 0, max: 99, suffix: '%' },
    to: { type: 'number', label: 'Charge to', default: 80, min: 1, max: 100, suffix: '%' },
    loss: { type: 'number', label: 'Charging loss', default: 10, min: 0, max: 40, suffix: '%', help: 'Share of power from the wall that never reaches the battery. About 10% on home charging.' },
    home: HOME_POWER,
    night: { type: 'number', label: 'Night rate', default: 22, min: 0, max: 200, suffix: 'c/kWh', help: 'Example. Use your off-peak rate.' },
    fast: { type: 'number', label: 'Public charger price', default: 85, min: 0, max: 300, suffix: 'c/kWh', help: 'Estimate. Check the charger or app.' },
    use: { ...EV_USE, label: 'Energy use when driving', help: 'From the battery. Used to work out the range added.' },
  },
  how: ['The battery energy added is its size times the change in charge. Home charging draws more than that from the wall because of losses.', 'Public fast chargers usually bill for energy delivered to the car, so no loss is added to that price.'],
  run({ battery, from, to, loss, home, night, fast, use }) {
    if (from >= to) throw new ToolError('The level you charge to must be higher than the level you start from.');
    const added = (battery * (to - from)) / 100;
    const wall = added / (1 - loss / 100);
    const range = (added / use) * 100;
    const rows: [string, number][] = [['Home, normal rate', (wall * home) / 100], ['Home, night rate', (wall * night) / 100], ['Public charger', (added * fast) / 100]];
    return {
      results: [
        { label: 'Cost at home', value: money(rows[0][1]) },
        { label: 'Cost at the night rate', value: money(rows[1][1]) },
        { label: 'Cost at a public charger', value: money(rows[2][1]) },
        { label: 'Range added', value: `${num(range, 0)} km` },
        { label: 'Power from the wall', value: `${num(wall, 1)} kWh` },
      ],
      tables: [{ caption: 'Cost of the energy per 100 km', head: ['Where', 'This charge', 'Per 100 km'], rows: rows.map(([n, c]) => [n, money(c), money((c / range) * 100)]) }],
      notes: ['Road user charges are extra. Some public chargers also charge by the minute or for overstaying.'],
    };
  },
});
