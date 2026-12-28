import { TOWNS, slugify, town, type Town } from '../data/towns';
import { clock } from './dates';
import { num } from './format';
import { distanceKm, type Point } from './geo';
import { ToolError } from './types';

/** Links between neighbouring towns: [town, town, highway km, typical minutes without stops]. */
const LINKS: readonly (readonly [string, string, number, number])[] = [
  ['kaitaia', 'kerikeri', 88, 75], ['kaitaia', 'whangarei', 155, 130], ['kerikeri', 'whangarei', 84, 70],
  ['whangarei', 'auckland', 158, 130], ['auckland', 'hamilton', 125, 90], ['auckland', 'thames', 115, 85],
  ['auckland', 'tauranga', 208, 160], ['thames', 'whitianga', 92, 90], ['thames', 'hamilton', 105, 85],
  ['thames', 'tauranga', 115, 95], ['whitianga', 'tauranga', 165, 150], ['hamilton', 'tauranga', 107, 85],
  ['hamilton', 'rotorua', 107, 80], ['hamilton', 'taupo', 153, 110], ['hamilton', 'new-plymouth', 240, 200],
  ['hamilton', 'whanganui', 328, 255], ['tauranga', 'whakatane', 93, 75], ['tauranga', 'rotorua', 65, 55],
  ['rotorua', 'whakatane', 85, 65], ['rotorua', 'taupo', 80, 60], ['rotorua', 'new-plymouth', 301, 235],
  ['whakatane', 'gisborne', 197, 165], ['taupo', 'napier', 141, 110], ['taupo', 'new-plymouth', 295, 230],
  ['taupo', 'whanganui', 225, 175], ['taupo', 'palmerston-north', 245, 180], ['taupo', 'wellington', 372, 275],
  ['gisborne', 'napier', 215, 185], ['napier', 'hastings', 20, 25], ['hastings', 'palmerston-north', 160, 125],
  ['hastings', 'masterton', 215, 165], ['new-plymouth', 'whanganui', 160, 135], ['whanganui', 'palmerston-north', 74, 60],
  ['whanganui', 'wellington', 195, 155], ['palmerston-north', 'masterton', 108, 85],
  ['palmerston-north', 'wellington', 142, 115], ['masterton', 'wellington', 100, 95],
  ['picton', 'blenheim', 28, 25], ['picton', 'nelson', 135, 110], ['blenheim', 'nelson', 115, 95],
  ['blenheim', 'kaikoura', 129, 100], ['blenheim', 'westport', 261, 210], ['blenheim', 'greymouth', 320, 250],
  ['nelson', 'westport', 222, 190], ['nelson', 'greymouth', 290, 230], ['nelson', 'christchurch', 418, 315],
  ['kaikoura', 'christchurch', 181, 150], ['kaikoura', 'westport', 330, 270], ['kaikoura', 'greymouth', 330, 270],
  ['westport', 'greymouth', 101, 85], ['westport', 'christchurch', 333, 270], ['greymouth', 'christchurch', 243, 210],
  ['greymouth', 'wanaka', 460, 365], ['christchurch', 'timaru', 163, 125], ['christchurch', 'wanaka', 424, 330],
  ['christchurch', 'queenstown', 483, 365], ['timaru', 'oamaru', 84, 65], ['timaru', 'wanaka', 277, 225],
  ['timaru', 'queenstown', 337, 270], ['oamaru', 'dunedin', 113, 90], ['oamaru', 'queenstown', 291, 225],
  ['oamaru', 'wanaka', 231, 180], ['dunedin', 'queenstown', 283, 220], ['dunedin', 'wanaka', 276, 220],
  ['dunedin', 'te-anau', 291, 220], ['dunedin', 'invercargill', 207, 155], ['wanaka', 'queenstown', 68, 65],
  ['queenstown', 'te-anau', 171, 130], ['queenstown', 'invercargill', 187, 145], ['te-anau', 'invercargill', 157, 125],
];
/** Wellington to Picton: about 3 h 30 min at sea, and vehicles check in about an hour before sailing. */
export const FERRY = { sail: 210, checkIn: 60 };
const FERRY_TOTAL = FERRY.sail + FERRY.checkIn;

export interface Leg { from: string; to: string; km: number; min: number; ferry: boolean }
export interface Route {
  /** Road km and driving minutes only. */
  km: number;
  min: number;
  /** 1 when the route crosses Cook Strait, otherwise 0. */
  ferries: number;
  /** Driving minutes plus ferry sailing and check-in. */
  total: number;
  legs: Leg[];
}
const NEIGHBOURS = new Map<string, Leg[]>(TOWNS.map((t) => [t.id, []]));
const connect = (from: string, to: string, km: number, min: number, ferry: boolean) => {
  NEIGHBOURS.get(from)!.push({ from, to, km, min, ferry });
  NEIGHBOURS.get(to)!.push({ from: to, to: from, km, min, ferry });
};
LINKS.forEach(([a, b, km, min]) => connect(a, b, km, min, false));
connect('wellington', 'picton', 0, 0, true);

/** Quickest route from one town to every town. */
export function routesFrom(start: string): Map<string, Route> {
  const best = new Map<string, Route>([[start, { km: 0, min: 0, ferries: 0, total: 0, legs: [] }]]);
  const queue = [start];
  for (const id of queue) {
    const r = best.get(id)!;
    for (const leg of NEIGHBOURS.get(id)!) {
      const total = r.total + (leg.ferry ? FERRY_TOTAL : leg.min);
      const known = best.get(leg.to);
      if (known && known.total <= total) continue;
      best.set(leg.to, {
        km: r.km + leg.km, min: r.min + leg.min, ferries: r.ferries + Number(leg.ferry), total, legs: [...r.legs, leg],
      });
      queue.push(leg.to);
    }
  }
  return best;
}
export const route = (a: string, b: string): Route => routesFrom(a).get(b)!;
export function requireDifferent(a: string, b: string): void {
  if (a === b) throw new ToolError('Choose two different towns.');
}
/** Find a town from typed text, ignoring case and macrons. */
export function findTown(text: string): Town {
  const id = slugify(text.trim());
  const found = TOWNS.find((t) => t.id === id);
  if (!found) throw new ToolError(`"${text.trim()}" is not on our list of towns. Try a larger town nearby, such as ${town('taupo').name} or Timaru.`);
  return found;
}
export const kmText = (km: number) => `${num(km, 0)} km`;
export const kgText = (kg: number) => `${num(kg, 0)} kg`;
export const ROAD_NOTE = 'Road distances and times are approximate. They come from typical highway routes between town centres and leave out stops, traffic, roadworks and closures. Check NZTA Journey Planner before you go.';
export const FERRY_NOTE = 'This route crosses Cook Strait. Kilometres and driving time cover the road only. The ferry adds about 3 h 30 min at sea and about an hour for vehicle check-in.';

/** Clock time for minutes after midnight on a starting day, naming the day when it changes. */
export function clockDay(mins: number): string {
  const d = Math.floor(Math.round(mins) / 1440);
  const day = d === 0 ? '' : d === 1 ? ' (next day)' : d === -1 ? ' (day before)' : ` (${Math.abs(d)} days ${d > 0 ? 'later' : 'before'})`;
  return clock(mins) + day;
}

export const NZ_AIRPORTS: Readonly<Record<string, Point & { name: string }>> = {
  akl: { name: 'Auckland', lat: -37.008, lon: 174.792 }, wlg: { name: 'Wellington', lat: -41.327, lon: 174.805 },
  chc: { name: 'Christchurch', lat: -43.489, lon: 172.532 }, zqn: { name: 'Queenstown', lat: -45.021, lon: 168.739 },
};
export interface City extends Point { name: string; zone: string }
const c = (name: string, lat: number, lon: number, zone: string): City => ({ name, lat, lon, zone });
/** Main airport position and time zone for cities people fly to from New Zealand. */
export const CITIES: Readonly<Record<string, City>> = {
  apia: c('Apia', -13.83, -172.008, 'Pacific/Apia'), bali: c('Bali (Denpasar)', -8.748, 115.167, 'Asia/Makassar'),
  bangkok: c('Bangkok', 13.681, 100.747, 'Asia/Bangkok'), brisbane: c('Brisbane', -27.384, 153.117, 'Australia/Brisbane'),
  delhi: c('Delhi', 28.566, 77.103, 'Asia/Kolkata'), doha: c('Doha', 25.273, 51.608, 'Asia/Qatar'),
  dubai: c('Dubai', 25.253, 55.364, 'Asia/Dubai'), hongkong: c('Hong Kong', 22.309, 113.915, 'Asia/Hong_Kong'),
  honolulu: c('Honolulu', 21.319, -157.922, 'Pacific/Honolulu'), london: c('London', 51.47, -0.454, 'Europe/London'),
  losangeles: c('Los Angeles', 33.942, -118.408, 'America/Los_Angeles'), melbourne: c('Melbourne', -37.673, 144.843, 'Australia/Melbourne'),
  nadi: c('Nadi', -17.755, 177.443, 'Pacific/Fiji'), newyork: c('New York', 40.64, -73.779, 'America/New_York'),
  paris: c('Paris', 49.01, 2.548, 'Europe/Paris'), perth: c('Perth', -31.94, 115.967, 'Australia/Perth'),
  rarotonga: c('Rarotonga', -21.203, -159.806, 'Pacific/Rarotonga'), sanfrancisco: c('San Francisco', 37.619, -122.375, 'America/Los_Angeles'),
  santiago: c('Santiago', -33.393, -70.786, 'America/Santiago'), seoul: c('Seoul', 37.463, 126.441, 'Asia/Seoul'),
  shanghai: c('Shanghai', 31.143, 121.805, 'Asia/Shanghai'), singapore: c('Singapore', 1.359, 103.989, 'Asia/Singapore'),
  sydney: c('Sydney', -33.946, 151.177, 'Australia/Sydney'), tokyo: c('Tokyo', 35.765, 140.386, 'Asia/Tokyo'),
  vancouver: c('Vancouver', 49.194, -123.184, 'America/Vancouver'),
};
const names = (o: Readonly<Record<string, { name: string }>>): Readonly<Record<string, string>> =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.name]));
export const CITY_OPTIONS = names(CITIES);
export const NZ_AIRPORT_OPTIONS = names(NZ_AIRPORTS);
/** Domestic flight minutes gate to gate: 30 minutes on the ground and climbing, then 500 km/h. */
export const domesticFlightMinutes = (a: Point, b: Point) => 30 + (distanceKm(a, b) / 500) * 60;
