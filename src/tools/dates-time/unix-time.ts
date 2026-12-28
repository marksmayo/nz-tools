import { clock, longDate, minutes } from '../../lib/dates';
import { nzToUtc, zoneOffset, zoneTime } from '../../lib/dates-time';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

const NZ = 'Pacific/Auckland';

export default defineTool({
  slug: 'unix-time',
  category: 'dates-time',
  title: 'Unix timestamp converter',
  summary: 'Convert a Unix timestamp to New Zealand time, or a New Zealand date and time to a timestamp, with daylight saving handled.',
  keywords: ['unix timestamp to nz time', 'epoch converter nz', 'timestamp to nzdt', 'nzst to utc'],
  inputs: {
    mode: { type: 'select', label: 'Convert', options: { stamp: 'Timestamp to New Zealand time', date: 'New Zealand time to timestamp' }, default: 'stamp' },
    stamp: { type: 'number', label: 'Timestamp', default: 1_800_000_000, min: -8_000_000_000_000, max: 8_000_000_000_000, integer: true, showIf: { field: 'mode', in: ['stamp'] } },
    unit: { type: 'select', label: 'Timestamp is in', options: { s: 'Seconds', ms: 'Milliseconds' }, default: 's', showIf: { field: 'mode', in: ['stamp'] } },
    date: { type: 'date', label: 'New Zealand date', default: 'today', showIf: { field: 'mode', in: ['date'] } },
    time: { type: 'time', label: 'New Zealand time', default: '12:00', showIf: { field: 'mode', in: ['date'] } },
  },
  how: [
    'A Unix timestamp counts the seconds since midnight UTC on 1 January 1970, ignoring leap seconds. New Zealand is 12 hours ahead of UTC in standard time and 13 hours in daylight time.',
    'One hour happens twice when daylight saving ends in April. For times in that hour, the tool uses the second one, in standard time. JavaScript works in milliseconds, so choose milliseconds for 13 digit numbers.',
  ],
  run({ mode, stamp, unit, date, time }) {
    const ms = mode === 'date' ? nzToUtc(date, minutes(time)) : unit === 's' ? stamp * 1000 : stamp;
    if (Math.abs(ms) > 8_000_000_000_000) throw new ToolError('That number is too large for seconds. Choose milliseconds instead.');
    const nz = zoneTime(NZ, ms);
    const utc = zoneTime('UTC', ms);
    const offset = zoneOffset(NZ, Math.floor(ms / 60_000) * 60_000) / 60;
    const nzText = `${clock(nz.mins)}, ${longDate(nz.date)}`;
    const seconds = String(Math.floor(ms / 1000));
    return {
      results: [
        ...(mode === 'stamp' ? [{ label: 'New Zealand time', value: nzText }, { label: 'Unix seconds', value: seconds }]
          : [{ label: 'Unix seconds', value: seconds }, { label: 'New Zealand time', value: nzText }]),
        { label: 'Unix milliseconds', value: String(ms) },
        { label: 'UTC', value: `${clock(utc.mins)}, ${longDate(utc.date)}` },
        { label: 'New Zealand offset', value: `UTC+${num(offset)} (${offset === 13 ? 'daylight time' : offset === 12 ? 'standard time' : 'historic time'})` },
        { label: 'ISO 8601', value: new Date(ms).toISOString() },
      ],
    };
  },
});
