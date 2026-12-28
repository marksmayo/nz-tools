import { minutes } from '../../lib/dates';
import { hm } from '../../lib/format';
import { clockDay } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

const FLIGHT = {
  60: 'Domestic, carry-on only (60 min before)', 90: 'Domestic with bags to check (90 min before)',
  120: 'Australia and the Pacific (2 hours before)', 180: 'Long haul (3 hours before)',
} as const;

export default defineTool({
  slug: 'airport-arrival',
  category: 'travel-distance',
  title: 'When to leave for the airport',
  summary: 'Work back from your flight time to find when to leave home and when to set your alarm, allowing for traffic and parking.',
  keywords: ['when to leave for airport', 'how early to get to auckland airport', 'airport arrival time nz', 'international check in time'],
  inputs: {
    depart: { type: 'time', label: 'Flight departs', default: '07:00' },
    flight: { type: 'select', label: 'Type of flight', options: FLIGHT, default: '120', help: 'Common guides. Your airline may ask for more.' },
    travel: { type: 'number', label: 'Trip to the airport', default: 45, min: 0, max: 1440, integer: true, suffix: 'min' },
    traffic: { type: 'number', label: 'Extra for traffic', default: 25, min: 0, max: 300, suffix: '%', help: 'Allow more at peak times and in Auckland.' },
    parking: { type: 'number', label: 'Parking, shuttle and drop-off', default: 15, min: 0, max: 240, integer: true, suffix: 'min' },
    ready: { type: 'number', label: 'Time to get ready', default: 45, min: 0, max: 480, integer: true, suffix: 'min' },
  },
  how: [
    'The tool takes the flight time and subtracts the time you want at the airport, then parking, then the trip with your traffic allowance, then the time you need to get ready.',
    'Airport times are common guides, not airline rules. Check-in and bag drop close at a fixed time before departure, so look at your booking. School holidays and long weekends are busier.',
  ],
  run({ depart, flight, travel, traffic, parking, ready }) {
    const there = minutes(depart) - Number(flight);
    const trip = Math.ceil(travel * (1 + traffic / 100) - 1e-9);
    const leave = there - parking - trip;
    return {
      results: [
        { label: 'Leave home by', value: clockDay(leave) },
        { label: 'Start getting ready by', value: clockDay(leave - ready) },
        { label: 'Arrive at the airport by', value: clockDay(there - parking) },
        { label: 'Be in the terminal by', value: clockDay(there) },
        { label: 'Home to take-off', value: hm(minutes(depart) - leave) },
      ],
      notes: ['"Day before" means the day before your flight.'],
    };
  },
});
