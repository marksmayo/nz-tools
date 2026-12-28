import { money, plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

/** [km/h over, up to and including; infringement fee; demerit points] */
const BANDS = [[10, 30, 10], [15, 80, 20], [20, 120, 20], [25, 170, 35], [30, 230, 35], [35, 300, 40], [40, 400, 50], [45, 510, 50], [50, 630, 50]] as const;

export default defineTool({
  slug: 'speeding-fine',
  category: 'driving',
  title: 'Speeding fine and demerit points',
  summary: 'Look up the New Zealand speeding fine and demerit points for how far over the limit you were, by officer or camera.',
  keywords: ['speeding fine nz', 'speeding ticket demerit points nz', 'speed camera fine nz'],
  inputs: {
    limit: { type: 'number', label: 'Speed limit', default: 50, min: 10, max: 110, integer: true, suffix: 'km/h' },
    speed: { type: 'number', label: 'Speed on the notice', default: 62, min: 10, max: 300, integer: true, suffix: 'km/h' },
    how: { type: 'select', label: 'Caught by', options: { officer: 'Police officer', camera: 'Speed camera' }, default: 'officer' },
  },
  how: [
    'Fees rise in steps from $30 for up to 10 km/h over the limit to $630 for 46 to 50 km/h over. More than 50 km/h over goes to court.',
    'Officer-issued notices carry 10 to 50 demerit points. Speed camera notices carry a fee but no points.',
    'Police can suspend a licence for 28 days on the spot for more than 40 km/h over a permanent limit, or more than 50 km/h over a temporary one. This does not apply to camera offences.',
  ],
  sources: ['police-speeding', 'nzta-demerits'],
  run({ limit, speed, how }) {
    if (speed <= limit) throw new ToolError('That speed is not over the limit, so there is no speeding fine.');
    const over = speed - limit;
    const officer = how === 'officer';
    const band = BANDS.find(([upTo]) => over <= upTo);
    return {
      results: [
        { label: 'Fine', value: band ? money(band[1], 0) : 'Set by a court' },
        { label: 'Demerit points', value: !officer ? 'None from a camera' : band ? plural(band[2], 'point') : 'Decided with the court case' },
        { label: 'Over the limit by', value: `${over} km/h` },
        { label: '28-day roadside suspension', value: officer && over > 40 ? 'Yes, on a permanent limit' : 'No' },
      ],
      tables: [{ caption: 'Speeding fees and points', head: ['Over the limit by', 'Fine', 'Points from an officer'], rows: BANDS.map(([upTo, fee, points], i) => [`${i === 0 ? 1 : BANDS[i - 1][0] + 1} to ${upTo} km/h`, money(fee, 0), String(points)]) }],
      notes: ['General information, not legal advice. Fees for heavy vehicles and dangerous driving charges differ. The notice itself shows what you owe and how to challenge it.'],
    };
  },
});
