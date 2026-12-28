import { town, TOWN_OPTIONS } from '../../data/towns';
import { fixed } from '../../lib/format';
import { bearing, compass, distanceKm } from '../../lib/geo';
import { kmText } from '../../lib/travel-distance';
import { defineTool } from '../../lib/types';

const PLACES = [
  ['Ronda, Spain', 36.742, -5.166], ['Córdoba, Spain', 37.888, -4.779], ['Seville, Spain', 37.389, -5.984],
  ['Gibraltar', 36.141, -5.354], ['Tangier, Morocco', 35.767, -5.8], ['Ciudad Real, Spain', 38.986, -3.927],
  ['Toledo, Spain', 39.863, -4.027], ['Cáceres, Spain', 39.476, -6.372], ['Ávila, Spain', 40.657, -4.7],
  ['Salamanca, Spain', 40.97, -5.664], ['Alaejos, Spain', 41.309, -5.217], ['Valladolid, Spain', 41.652, -4.725],
  ['León, Spain', 42.599, -5.572], ['Santiago de Compostela, Spain', 42.878, -8.545], ['A Coruña, Spain', 43.362, -8.411],
  ['Mondoñedo, Spain', 43.428, -7.363], ['Málaga, Spain', 36.721, -4.421], ['Porto, Portugal', 41.158, -8.629],
] as const;
const coord = (n: number, pos: string, neg: string) => `${fixed(Math.abs(n), 2)}° ${n < 0 ? neg : pos}`;

export default defineTool({
  slug: 'antipodes',
  category: 'travel-distance',
  title: 'Antipode finder',
  summary: 'Find the point on the exact opposite side of the world from a New Zealand town, and the nearest place in Spain, Portugal or Morocco.',
  keywords: ['antipode of auckland', 'opposite side of the world from nz', 'dig through the earth nz', 'antipodes map'],
  inputs: {
    mode: { type: 'select', label: 'Start from', options: { town: 'A New Zealand town', point: 'Any coordinates' }, default: 'town' },
    place: { type: 'select', label: 'Town', options: TOWN_OPTIONS, default: 'wellington', showIf: { field: 'mode', in: ['town'] } },
    lat: { type: 'number', label: 'Latitude', default: -41.29, min: -90, max: 90, help: 'South is negative.', showIf: { field: 'mode', in: ['point'] } },
    lon: { type: 'number', label: 'Longitude', default: 174.78, min: -180, max: 180, help: 'West is negative.', showIf: { field: 'mode', in: ['point'] } },
  },
  how: [
    'To find the opposite point, swap north and south for the latitude, and move the longitude by 180 degrees.',
    'Much of the North Island sits opposite Spain. Most of the South Island is opposite the Atlantic, off the coast of Galicia. The nearest place comes from a short list of cities and towns in that area, so for points outside New Zealand it may be far away.',
  ],
  run({ mode, place, lat, lon }) {
    const from = mode === 'town' ? town(place) : { lat, lon };
    const opposite = { lat: -from.lat, lon: from.lon > 0 ? from.lon - 180 : from.lon + 180 };
    const near = PLACES.map(([name, la, lo]) => ({ name, point: { lat: la, lon: lo }, km: distanceKm(opposite, { lat: la, lon: lo }) })).sort((a, b) => a.km - b.km);
    return {
      results: [
        { label: 'Opposite point', value: `${coord(opposite.lat, 'N', 'S')}, ${coord(opposite.lon, 'E', 'W')}` },
        { label: 'Nearest listed place', value: near[0].name },
        { label: 'Distance from the opposite point', value: kmText(near[0].km) },
        { label: 'Direction from the opposite point', value: compass(bearing(opposite, near[0].point)) },
        { label: 'Straight through the Earth', value: '12,742 km' },
      ],
      tables: [{ caption: 'Closest places to the opposite point', head: ['Place', 'Distance'], rows: near.slice(0, 5).map((n) => [n.name, kmText(n.km)]) }],
    };
  },
});
