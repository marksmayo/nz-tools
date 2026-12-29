/** [name, latitude, longitude, region, island] */
const T = [
  ['Kaitaia', -35.114, 173.263, 'Northland', 'North'], ['Kerikeri', -35.227, 173.948, 'Northland', 'North'],
  ['Whangārei', -35.725, 174.324, 'Northland', 'North'], ['Auckland', -36.848, 174.763, 'Auckland', 'North'],
  ['Hamilton', -37.787, 175.279, 'Waikato', 'North'], ['Thames', -37.138, 175.54, 'Waikato', 'North'],
  ['Whitianga', -36.833, 175.7, 'Waikato', 'North'], ['Tauranga', -37.688, 176.165, 'Bay of Plenty', 'North'],
  ['Whakatāne', -37.953, 176.991, 'Bay of Plenty', 'North'], ['Rotorua', -38.137, 176.25, 'Bay of Plenty', 'North'],
  ['Taupō', -38.686, 176.07, 'Waikato', 'North'], ['Gisborne', -38.662, 178.018, 'Gisborne', 'North'],
  ['Napier', -39.493, 176.912, "Hawke’s Bay", 'North'], ['Hastings', -39.638, 176.849, "Hawke’s Bay", 'North'],
  ['New Plymouth', -39.056, 174.075, 'Taranaki', 'North'], ['Whanganui', -39.93, 175.05, 'Manawatū-Whanganui', 'North'],
  ['Palmerston North', -40.352, 175.608, 'Manawatū-Whanganui', 'North'], ['Masterton', -40.96, 175.658, 'Wellington', 'North'],
  ['Wellington', -41.287, 174.776, 'Wellington', 'North'], ['Picton', -41.29, 174.008, 'Marlborough', 'South'],
  ['Blenheim', -41.514, 173.961, 'Marlborough', 'South'], ['Nelson', -41.271, 173.284, 'Nelson', 'South'],
  ['Kaikōura', -42.4, 173.681, 'Canterbury', 'South'], ['Westport', -41.754, 171.606, 'West Coast', 'South'],
  ['Greymouth', -42.45, 171.21, 'West Coast', 'South'], ['Christchurch', -43.532, 172.636, 'Canterbury', 'South'],
  ['Timaru', -44.397, 171.255, 'Canterbury', 'South'], ['Oamaru', -45.097, 170.971, 'Otago', 'South'],
  ['Queenstown', -45.031, 168.663, 'Otago', 'South'], ['Wānaka', -44.697, 169.133, 'Otago', 'South'],
  ['Te Anau', -45.415, 167.718, 'Southland', 'South'], ['Dunedin', -45.879, 170.503, 'Otago', 'South'],
  ['Invercargill', -46.413, 168.354, 'Southland', 'South'],
] as const;
export interface Town { id: string; name: string; lat: number; lon: number; region: string; island: 'North' | 'South' }
export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const TOWNS: readonly Town[] = T.map(([name, lat, lon, region, island]) =>
  ({ id: slugify(name), name, lat, lon, region, island }));
/** Look up a town by id. Ids come from TOWN_OPTIONS, so the town always exists. */
export const town = (id: string) => TOWNS.find((t) => t.id === id) as Town;
/** Options for a select field. */
export const TOWN_OPTIONS: Readonly<Record<string, string>> = Object.fromEntries(TOWNS.map((t) => [t.id, t.name]));
