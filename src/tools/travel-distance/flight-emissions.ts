import { num } from '../../lib/format';
import { distanceKm } from '../../lib/geo';
import { CITIES, CITY_OPTIONS, kgText, kmText, NZ_AIRPORT_OPTIONS, NZ_AIRPORTS } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

const CLASSES = { economy: 'Economy', premium: 'Premium economy', business: 'Business', first: 'First' } as const;
/** UK Government 2025, kg CO2e per passenger km including high-altitude effects. */
const LONG = { economy: 0.11704, premium: 0.18726, business: 0.3394, first: 0.46814 };
const SHORT = { economy: 0.12576, premium: 0.18863, business: 0.18863, first: 0.18863 };
const factors = (km: number) => (km < 3700 ? SHORT : LONG);

export default defineTool({
  slug: 'flight-emissions',
  category: 'travel-distance',
  title: 'Flight carbon footprint',
  summary: 'Estimate the kilograms of CO2e for flights from New Zealand by destination, cabin class and number of travellers.',
  keywords: ['flight carbon footprint nz', 'flight emissions calculator', 'co2 auckland to london', 'business class emissions'],
  inputs: {
    from: { type: 'select', label: 'Leaving from', options: NZ_AIRPORT_OPTIONS, default: 'akl' },
    to: { type: 'select', label: 'Flying to', options: CITY_OPTIONS, default: 'london' },
    cabin: { type: 'select', label: 'Cabin', options: CLASSES, default: 'economy' },
    people: { type: 'number', label: 'Travellers', default: 1, min: 1, max: 500, integer: true },
    back: { type: 'checkbox', label: 'Return trip', default: true },
  },
  how: [
    'Emissions are the straight-line distance times a factor for each passenger kilometre. The factors are the UK Government 2025 set, which counts the extra warming from high-altitude effects. We read them from two publications that quote the set, because the original table could not be opened.',
    'Flights under 3,700 km use short-haul factors: 0.126 kg in economy and 0.189 kg in any higher cabin. Longer flights use 0.117 kg in economy, 0.187 premium economy, 0.339 business and 0.468 first. Higher cabins take more floor space, so each seat carries more of the fuel.',
    'Airline calculators often show about 40% less because many leave out high-altitude effects. Stopovers add distance that is not counted here.',
  ],
  sources: ['uk-flight-factors'],
  run({ from, to, cabin, people, back }) {
    const km = distanceKm(NZ_AIRPORTS[from], CITIES[to]) * (back ? 2 : 1);
    const set = factors(km / (back ? 2 : 1));
    const kg = km * set[cabin] * people;
    return {
      results: [
        { label: 'Total emissions', value: `${kgText(kg)} CO2e` },
        { label: 'Per person', value: `${kgText(kg / people)} CO2e` },
        { label: 'Distance flown per person', value: kmText(km) },
        { label: 'Same as driving', value: `${kmText(kg / 0.2)} in a petrol car` },
        { label: 'Factor used', value: `${num(set[cabin], 3)} kg per passenger km` },
      ],
      charts: [{
        type: 'bar', title: 'Emissions for one traveller by cabin', labels: Object.values(CLASSES), unit: 'kg CO2e',
        series: [{ name: 'This trip', values: (Object.keys(CLASSES) as (keyof typeof CLASSES)[]).map((k) => km * set[k]) }],
      }],
      notes: ['The driving comparison assumes 0.2 kg CO2e a km, a round figure for a mid-sized petrol car.'],
    };
  },
});
