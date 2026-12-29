import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'tramping-time': [
    { in: { distance: '10', ascent: '600', pace: 'fit', terrain: 'track', breaks: '10', start: '08:00', finish: '17:00' }, out: { 'Total time': '3 h 30 min', 'Walking time': '3 h', 'Arrival time': '11:30 am', 'Latest start': '1:30 pm' }, why: "Naismith: 10 / 5 = 2 h plus 600 / 600 = 1 h is 3 h. Breaks 3 x 10 min gives 3 h 30. 17:00 less 3 h 30 is 1:30 pm." },
    { in: { distance: '6', ascent: '300', pace: 'slow', terrain: 'rough', breaks: '0', start: '09:00', finish: '02:00' }, out: { 'Total time': '3 h 54 min', 'Arrival time': '12:54 pm', 'Latest start': 'The day before' }, why: '(6 / 3 + 300 / 300) x 1.3 = 3.9 h = 3 h 54. 2:00 am less 3 h 54 falls on the day before.' },
    { in: { distance: '40', ascent: '2000', pace: 'average' }, error: 'Split the trip into days', why: '40 / 4 + 2000 / 450 is 14.4 h before breaks, over the 12 h cap.' },
  ],
  'great-walk-planner': [
    { in: { walk: 'milford', days: '4', adults: '2', children: '2', fee: '100', transport: '50' }, out: { 'Total for the group': '$1,100', 'Cost per person': '$275', 'Hut fees': '$900', Nights: '3 nights', 'Average distance a day': '13.4 km', 'Your pace': 'Usual time' }, why: '3 nights x $100 x (2 + 2 x half) = $900, plus 4 x $50 = $1,100. 53.5 / 4 = 13.375 km.' },
    { in: { walk: 'routeburn', days: '1', adults: '1', children: '0', fee: '88', transport: '150' }, out: { 'Total for the group': '$150', Nights: '0 nights', 'Average distance a day': '33 km', 'Your pace': 'Faster than usual' }, why: 'No nights, so only transport is paid. The usual minimum is 2 days.' },
    { in: { walk: 'rakiura', days: '5', adults: '1', fee: '50', transport: '0' }, out: { 'Total for the group': '$200', 'Your pace': 'Slower than usual' }, why: '4 nights x $50 = $200, and Rakiura is usually 3 days.' },
  ],
  'pack-weight': [
    { in: { body: '70', limit: '20' }, out: { 'Pack weight': '13.4 kg', 'Share of body weight': '19.1%', 'Target weight': '14.0 kg', 'Room to spare': '0.6 kg', 'Weight on the last day': '11.0 kg' }, why: '2 + 3 + 2.5 + 2 + 0.8 x 3 + 1.5 = 13.4 kg. 13.4 / 70 = 19.14%. 20% of 70 = 14.' },
    { in: { body: '50' }, out: { 'Share of body weight': '26.8%', 'Over target by': '3.4 kg' }, why: '13.4 / 50 = 26.8%, and 20% of 50 is 10 kg, so 3.4 kg over.' },
  ],
  'tramping-food': [
    { in: { people: '2', days: '3', spare: '1', energy: '13000', density: '16.25' }, out: { 'Total food to carry': '6.4 kg', 'Food per person a day': '800 g', 'Food per person': '3.2 kg', 'Total energy': '104,000 kJ' }, why: '13,000 / 16.25 = 800 g. x 4 days = 3.2 kg, x 2 people = 6.4 kg. 13,000 x 8 = 104,000.' },
    { in: { people: '1', days: '1', spare: '0', energy: '10000', density: '20' }, out: { 'Total food to carry': '0.5 kg', 'Food per person a day': '500 g' }, why: '10,000 kJ / 20 kJ per gram = 500 g for one day.' },
  ],
  'wind-chill': [
    { in: { temp: '-10', wind: '20' }, out: { 'Feels like': '-17.9 °C', 'Colder than the air by': '7.9 °C', 'What it means': 'Very cold: high risk of hypothermia without full cover' }, why: 'The published wind chill chart gives -18 at -10 °C and 20 km/h; the formula worked separately gives -17.86.' },
    { in: { temp: '5', wind: '40' }, out: { 'Feels like': '-0.7 °C', 'What it means': 'Cold: wear windproof layers, hat and gloves' }, why: '40^0.16 = 1.8043. 13.12 + 3.1075 - 20.515 + 3.577 = -0.71.' },
    { in: { temp: '10', wind: '10' }, out: { 'Feels like': '8.6 °C', 'What it means': 'Cool: keep a windproof layer handy' }, why: '10^0.16 = 1.44544. 13.12 + 6.215 + 1.44544 x (3.965 - 11.37) = 8.63.' },
    { in: { temp: '-20', wind: '50' }, out: { 'Feels like': '-35.4 °C', 'What it means': 'Bare skin can freeze in 10 to 30 minutes' }, why: 'The published chart gives -35 at -20 °C and 50 km/h; formula -35.40.' },
    { in: { temp: '5', wind: '3' }, error: 'at least 5 km/h', why: 'The index is not defined for wind under about 5 km/h.' },
    { in: { temp: '-30', wind: '80' }, out: { 'Feels like': '-52.4 °C', 'What it means': 'Bare skin can freeze in 2 to 5 minutes' }, why: '80^0.16 = 2.0160. 13.12 - 18.645 - 22.922 - 23.980 = -52.43.' },
    { in: { temp: '-25', wind: '50' }, out: { 'What it means': 'Bare skin can freeze in 5 to 10 minutes' }, why: 'The published chart gives -42 at -25 °C and 50 km/h.' },
  ],
  'heat-index': [
    { in: { temp: '32.2222', humidity: '70' }, out: { 'Feels like': '41.1 °C', 'Heat stress level': 'Danger', 'In full sun, up to': '49.1 °C' }, why: 'The US chart gives 106 °F at 90 °F and 70%. The regression gives 105.92 °F = 41.07 °C.' },
    { in: { temp: '35', humidity: '10' }, out: { 'Feels like': '31.9 °C', 'Heat stress level': 'Caution' }, why: '95 °F at 10%: regression less the dry adjustment of 0.75 gives 89.45 °F = 31.92 °C.' },
    { in: { temp: '28', humidity: '90' }, out: { 'Feels like': '34.0 °C', 'Heat stress level': 'Extreme caution' }, why: '82.4 °F at 90%: regression plus the humid adjustment of 0.46 gives 93.21 °F = 34.00 °C.' },
    { in: { temp: '22', humidity: '50' }, out: { 'Feels like': '21.6 °C', 'Heat stress level': 'Low' }, why: 'Below 80 °F the simple formula applies: 0.5 x (71.6 + 61 + 4.32 + 4.7) = 70.81 °F = 21.56 °C.' },
    { in: { temp: '33', humidity: '90' }, out: { 'Feels like': '53.5 °C', 'Heat stress level': 'Extreme danger' }, why: '91.4 °F at 90% gives 128.38 °F = 53.54 °C, over the 51 °C line.' },
    { in: { temp: '45', humidity: '60' }, error: 'hotter and more humid', why: 'The regression returns 186 °F, far outside the published chart.' },
  ],
  'dew-point': [
    { in: { temp: '20', humidity: '50', surface: '5' }, out: { 'Dew point': '9.3 °C', 'On that surface': 'Condensation will form', 'Humidity at the surface': '100%', 'Keep surfaces above to limit mould': '12.6 °C' }, why: 'Standard tables give 9.3 °C for 20 °C and 50%. 5 °C is below it. At 62.5% the dew point is 12.6 °C.' },
    { in: { temp: '20', humidity: '60', surface: '14' }, out: { 'Dew point': '12.0 °C', 'On that surface': 'No water, but mould risk', 'Humidity at the surface': '88%' }, why: 'Dew point 12.0 °C is below 14 °C, but 0.6 x e(20) / e(14) = 87.7%.' },
    { in: { temp: '25', humidity: '40', surface: '20' }, out: { 'Dew point': '10.5 °C', 'On that surface': 'Should stay dry', 'Humidity at the surface': '54%' }, why: '0.4 x e(25) / e(20) = 54.2%, under 80%.' },
    { in: { temp: '15', humidity: '90', surface: '20' }, out: { 'Dew point': '13.4 °C', 'Keep surfaces above to limit mould': '15.0 °C' }, why: 'Air already over 80% cannot be made safe by a cooler surface, so the limit is the air temperature.' },
  ],
  'snow-level': [
    { in: { temp: '10', base: '0', target: '1000', lapse: '6.5', margin: '300' }, out: { 'Temperature up there': '3.5 °C', 'Freezing level': '1,538 m', 'Snow possible down to': '1,238 m' }, why: '10 - 6.5 = 3.5. 10 / 6.5 x 1000 = 1,538 m, less 300.' },
    { in: { temp: '-2', base: '500', target: '1500', lapse: '5', margin: '300' }, out: { 'Temperature up there': '-7.0 °C', 'Freezing level': '100 m', 'Snow possible down to': '0 m' }, why: '-2 - 5 = -7. 500 - 2 / 5 x 1000 = 100 m, and 100 - 300 is below sea level.' },
  ],
  'altitude-pressure': [
    { in: { height: '0', sea: '1013.25' }, out: { 'Air pressure': '1,013 hPa', 'Water boils at': '100.0 °C', 'Oxygen compared with sea level': '100%' }, why: 'Water boils at 100 °C at standard sea level pressure.' },
    { in: { height: '3724', sea: '1013.25' }, out: { 'Air pressure': '639 hPa', 'Water boils at': '87.6 °C', 'Oxygen compared with sea level': '63%' }, why: 'Aoraki: 1013.25 x ((288.15 - 0.0065 x 3724) / 288.15)^5.2558 = 638.9 hPa.' },
    { in: { height: '1000', sea: '1000' }, out: { 'Air pressure': '887 hPa', 'Water boils at': '96.3 °C' }, why: 'The standard atmosphere is 88.7% of sea level pressure at 1,000 m.' },
  ],
  'sunburn-time': [
    { in: { uv: '12', skin: 'ii', ground: 'grass', spf: '50' }, out: { 'Skin can start to burn in': '13 min', 'With sunscreen as most people apply it': '2 h', 'Sun protection': 'Needed: cover up, shade, hat, sunscreen, sunglasses' }, why: '250 J / (1.5 x 12) = 13.9 min, rounded down. x 16.7 is over the 2 h cap.' },
    { in: { uv: '2', skin: 'i', ground: 'grass', spf: '1' }, out: { 'Skin can start to burn in': '1 h 6 min', 'With sunscreen as most people apply it': '1 h 6 min', 'Sun protection': 'Usually not needed, except near snow or water' }, why: '200 / 3 = 66.7 min. SPF 1 adds nothing.' },
    { in: { uv: '10', skin: 'i', ground: 'sand', spf: '9' }, out: { 'Skin can start to burn in': '11 min', 'With sunscreen as most people apply it': '34 min' }, why: '200 / (15 x 1.15) = 11.6 min. A third of SPF 9 is 3, so 34.8 min.' },
    { in: { uv: '3', skin: 'vi', ground: 'grass', spf: '50' }, out: { 'Skin can start to burn in': '3 h 42 min', 'With sunscreen as most people apply it': 'Put it on again every 2 hours' }, why: '1,000 / 4.5 = 222 min, longer than sunscreen lasts.' },
  ],
  'sunscreen-amount': [
    { in: { adults: '2', children: '2', wear: 'shorts', hours: '4', days: '7', childShare: '50', bottle: '200', price: '20' }, out: { 'Sunscreen needed': '1,050 mL', 'Bottles to buy': '6 bottles', Cost: '$120.00', 'Each adult, each time': '25 mL (5 teaspoons)', 'Times a day': '2' }, why: '25 mL x (2 + 1) x 2 times x 7 days = 1,050 mL, which is 5.25 bottles, so 6.' },
    { in: { adults: '1', children: '0', wear: 'covered', hours: '5', days: '1' }, out: { 'Sunscreen needed': '15 mL', 'Bottles to buy': '1 bottle', 'Each adult, each time': '5 mL (1 teaspoon)', 'Times a day': '3' }, why: 'One 5 mL teaspoon, 3 times in 5 hours.' },
  ],
  'uv-by-month': [
    { in: { town: 'auckland', month: 'm1', ozone: '290' }, out: { 'Clear-sky peak UV index': '11.7', Level: 'Extreme', 'Highest month': 'December' }, why: 'A separate solar position calculation puts the 21 January noon sun at 73 degrees, and the formula gives 11.71.' },
    { in: { town: 'timaru', month: 'm1', ozone: '290' }, out: { 'Clear-sky peak UV index': '10.4', Level: 'Very high', 'Months at 3 or more': '9' }, why: 'Separate calculation: 10.38, with May, June and July at 1.7, 1.2 and 1.6.' },
    { in: { town: 'auckland', month: 'm3', ozone: '290' }, out: { 'Clear-sky peak UV index': '7.6', Level: 'Very high' }, why: 'Separate calculation: 7.56 on 21 March, reported as 8.' },
    { in: { town: 'auckland', month: 'm4', ozone: '290' }, out: { 'Clear-sky peak UV index': '4.8', Level: 'Moderate' }, why: 'Separate calculation: 4.78 on 21 April.' },
    { in: { town: 'invercargill', month: 'm6', ozone: '290' }, out: { 'Clear-sky peak UV index': '1.0', Level: 'Low', 'Months at 3 or more': '9' }, why: 'Separate calculation: 0.99. Only May, June and July stay under 3: April is 2.8 and August 2.7, both reported as 3.' },
    { in: { town: 'wellington', month: 'm1', ozone: '290' }, out: { 'Clear-sky peak UV index': '11.0', Level: 'Extreme' }, why: 'Rounds to 11, where extreme starts.' },
  ],
  'beaufort-wind': [
    { in: { speed: '34', unit: 'knots' }, out: { 'Beaufort force': 'Force 8: Gale', 'Kilometres an hour': '63.0 km/h', 'Metres a second': '17.5 m/s' }, why: 'Gale starts at 34 knots. 34 x 1.852 = 62.97 km/h = 17.49 m/s.' },
    { in: { speed: '10', unit: 'ms' }, out: { 'Beaufort force': 'Force 5: Fresh breeze', Knots: '19.4 kn', 'Kilometres an hour': '36.0 km/h' }, why: '10 m/s = 36 km/h = 19.44 knots, inside 17 to 21.' },
    { in: { speed: '120', unit: 'kmh' }, out: { 'Beaufort force': 'Force 12: Hurricane force', Knots: '64.8 kn' }, why: '120 / 1.852 = 64.79 knots, which is 64 or more.' },
  ],
  'marine-units': [
    { in: { distance: '12', unit: 'nm', speed: '18', current: '0', burn: '25' }, out: { 'Trip time': '40 min', 'Fuel used': '16.7 L', Kilometres: '22.22 km', 'Speed over the ground': '18.0 kn (33.3 km/h)' }, why: '12 / 18 h = 40 min. 25 x 2/3 = 16.67 L. 12 x 1.852 = 22.224 km.' },
    { in: { distance: '18.52', unit: 'km', speed: '8', current: '2', burn: '25' }, out: { 'Trip time': '1 h', 'Fuel used': '25.0 L', 'Nautical miles': '10.00 nm' }, why: '18.52 km is 10 nm, at 8 + 2 = 10 knots.' },
    { in: { speed: '3', current: '-3' }, error: 'you would never arrive', why: '3 knots into a 3 knot current is no progress.' },
  ],
  'boat-fuel': [
    { in: { distance: '10', speed: '20', burn: '40', rough: '50', aboard: '60', price: '3' }, out: { 'Fuel to carry': '90.0 L', 'Enough on board': 'No, add 30.0 L', 'Fuel for the trip out': '20.0 L', 'Fuel for the trip home': '30.0 L', 'Furthest out on your fuel': '6.7 nm', 'Likely fuel cost': '$150.00' }, why: '2 L a mile out and 3 L home. 30 x 3 = 90 L. 60 / 3 / 3 = 6.67 nm. 50 L x $3.' },
    { in: { distance: '10', speed: '20', burn: '40', rough: '50', aboard: '90' }, out: { 'Enough on board': 'Yes', 'Furthest out on your fuel': '10.0 nm' }, why: '90 L is exactly three thirds of 30 L.' },
  ],
  'tide-rule-of-twelfths': [
    { in: { time1: '06:00', height1: '0', time2: '12:00', height2: '3.6', at: '09:00' }, out: { 'Tide height': '1.80 m', 'Tide is': 'Coming in', 'Moving at': '0.90 m an hour', 'Until the next tide': '3 h' }, why: 'After 3 of 6 hours, 6/12 of 3.6 m has come in. The fourth hour moves 3/12 = 0.9 m.' },
    { in: { time1: '20:00', height1: '3', time2: '02:00', height2: '0.6', at: '01:00' }, out: { 'Tide height': '0.80 m', 'Tide is': 'Going out', 'Moving at': '0.20 m an hour', 'Until the next tide': '1 h' }, why: 'After 5 hours 11/12 of 2.4 m has gone: 3 - 2.2 = 0.8. The last hour moves 1/12 = 0.2 m.' },
    { in: { time1: '06:00', height1: '2', time2: '12:00', height2: '2', at: '12:00' }, out: { 'Tide height': '2.00 m', 'Tide is': 'Slack', 'Until the next tide': '0 min' }, why: 'Equal heights mean no movement.' },
    { in: { time1: '06:00', time2: '08:00', at: '07:00' }, error: '4 to 9 hours apart', why: 'Two hours cannot separate high and low water.' },
    { in: { time1: '06:00', time2: '12:00', at: '13:00' }, error: 'not between the two tides', why: '1 pm is after the second tide.' },
  ],
  'fishing-bag-limit': [
    { in: { rule: 'snapEast', people: '2', fish: '8', smallest: '32' }, out: { 'Your catch': 'Within these limits', 'Most your group can keep': '14', 'Still allowed today': '6', 'Minimum length': '30 cm' }, why: '7 each x 2 = 14, less 8 is 6. 32 cm is over the 30 cm minimum.' },
    { in: { rule: 'snapWest', people: '1', fish: '12', smallest: '30' }, out: { 'Your catch': '2 fish over the limit', 'Still allowed today': '0' }, why: 'The limit is 10, so 12 is 2 over.' },
    { in: { rule: 'kingChallenger', people: '1', fish: '2', smallest: '70' }, out: { 'Your catch': 'Undersized fish kept', 'Minimum length': '75 cm' }, why: 'Two kingfish are within 3, but 70 cm is under 75 cm.' },
    { in: { rule: 'own', limit: '20', size: '0', people: '3', fish: '10' }, out: { 'Your catch': 'Within these limits', 'Most your group can keep': '60', 'Minimum length': 'None' }, why: '20 x 3 = 60 with no minimum size.' },
  ],
  'fish-weight-length': [
    { in: { species: 'own', length: '100', a: '0.01', b: '3', condition: '15' }, out: { 'Estimated weight': '10.00 kg', 'In pounds': '22.0 lb', 'Likely range': '8.50 to 11.50 kg' }, why: '0.01 x 100^3 = 10,000 g. 10 / 0.4536 = 22.05 lb. 15% either way.' },
    { in: { species: 'trout', length: '50' }, out: { 'Estimated weight': '1.50 kg' }, why: '0.012 x 125,000 = 1,500 g.' },
    { in: { species: 'snapper', length: '30' }, out: { 'Estimated weight': '0.60 kg' }, why: '0.04467 x 30^2.793 = 596.5 g, worked separately in Python.' },
  ],
  'moon-phase': [
    { in: { date: '2026-10-26' }, out: { Phase: 'Full moon', 'Lit up at 9 pm': '100%', 'Next full moon': '26 October 2026, about 5 pm', 'Next new moon': '9 November 2026, about 8 pm' }, why: 'Full Meeus phase calculation run separately: full 26 October 04:11 UT = 5:11 pm NZDT, and new 9 November 07:01 UT = 8:01 pm.' },
    { in: { date: '2026-12-28' }, out: { Phase: 'Waning gibbous', 'Next full moon': '23 January 2027, about 1 am' }, why: 'Between full on 24 December and last quarter on 31 December. Next full 22 January 12:17 UT = 1:17 am NZDT on the 23rd.' },
    { in: { date: '2027-07-01' }, out: { Phase: 'Waning crescent' }, why: 'Last quarter was 27 June 2027 and new moon is 4 July 2027.' },
  ],
  'maramataka-moon': [
    { in: { date: '2027-01-08', first: 'd0' }, out: { 'Night of the month': 'Whiro', Count: 'Night 1 of 30', 'Next month begins': '7 February 2027' }, why: 'New moon is 8 January and next 7 February in New Zealand time, 30 days apart.' },
    { in: { date: '2026-12-28', first: 'd0' }, out: { 'Night of the month': 'Korekore-te-whiwhia', Count: 'Night 20 of 30', 'This month began': '9 December 2026' }, why: 'New moon 9 December NZ time, so the 28th is night 20, the 20th name on the list.' },
    { in: { date: '2026-12-10', first: 'd2' }, out: { 'Night of the month': 'Mutuwhenua', Count: 'Night 30 of 30', 'This month began': '11 November 2026' }, why: 'Counting from two days after the 9 November new moon, 10 December is day 30, one day before the next start.' },
    { in: { date: '2026-12-28', names: 'Whiro' }, error: 'Enter 30 names', why: 'One name cannot cover a whole lunar month.' },
  ],
  'hunting-meat-yield': [
    { in: { animal: 'whole', weight: '100', dress: '75', meat: '48', loss: '10', serve: '150', price: '25' }, out: { 'Boneless venison': '32.4 kg', Servings: '216', 'Gutted weight': '75.0 kg', 'Worth about': '$810' }, why: '100 x 0.75 x 0.48 x 0.9 = 32.4 kg. / 0.15 = 216. x $25 = $810.' },
    { in: { animal: 'gutted', weight: '60' }, out: { 'Boneless venison': '25.9 kg', Servings: '172', 'Gutted weight': '60.0 kg' }, why: '60 x 0.48 x 0.9 = 25.92 kg, 172.8 servings.' },
    { in: { animal: 'redHind' }, out: { 'Gutted weight': '67.5 kg', 'Boneless venison': '29.2 kg' }, why: '90 x 0.75 = 67.5. x 0.432 = 29.16 kg.' },
  ],
  'magnetic-declination': [
    { in: { bearing: '90', direction: 'toMap', angle: '22', distance: '2' }, out: { 'Map bearing': '112.0°', Direction: 'ESE', 'Bearing back': '292.0°', 'How far off without converting': '763 m' }, why: '90 + 22 = 112. The chord is 2 x 2,000 x sin(11°) = 763 m.' },
    { in: { bearing: '10', direction: 'toCompass', angle: '20', distance: '0' }, out: { 'Compass bearing': '350.0°', Direction: 'N', 'Bearing back': '170.0°', 'How far off without converting': '0 m' }, why: '10 - 20 = -10, which wraps to 350.' },
  ],
  'map-scale': [
    { in: { cm: '4', scale: 's50', contours: '15', interval: '20' }, out: { 'Distance on the ground': '2.00 km', 'Height change': '300 m', Gradient: '15%', 'Slope angle': '8.5°', 'Distance along the slope': '2.02 km' }, why: '4 x 500 m = 2 km. 300 / 2,000 = 15%, atan = 8.53°, hypotenuse 2,022 m.' },
    { in: { cm: '2', scale: 's25', contours: '15', interval: '20' }, out: { 'Distance on the ground': '0.50 km', Gradient: '60%', 'Slope angle': '31.0°', 'Distance along the slope': '0.58 km' }, why: '2 x 250 m = 500 m. 300 / 500 = 60%, atan = 30.96°, hypotenuse 583 m.' },
  ],
  'river-crossing': [
    { in: { width: '8', depth: '0.3', deepest: '0.4', float: '10', seconds: '15', thigh: '0.6', signs: '' }, out: { Decision: 'No limit reached, but if in doubt stay out', 'Surface speed': '0.67 m/s (2.4 km/h)', 'River flow': '1.36 cumecs', 'Depth times speed': '0.27', 'Reasons against': '0' }, why: '10 / 15 = 0.667 m/s. 8 x 0.3 x 0.667 x 0.85 = 1.36. 0.4 x 0.667 = 0.267.' },
    { in: { deepest: '0.7', float: '10', seconds: '5', thigh: '0.6', signs: 'dirty' }, out: { Decision: 'Do not cross', 'Surface speed': '2.00 m/s (7.2 km/h)', 'Depth times speed': '1.40', 'Reasons against': '4' }, why: '0.7 is over 0.6, 2 m/s is over 1, 1.4 is over 0.5 and a warning sign is ticked.' },
    { in: { deepest: '0.6', float: '10', seconds: '20', thigh: '0.6', signs: '' }, out: { Decision: 'Do not cross', 'Reasons against': '1' }, why: 'Exactly thigh deep is too deep, even at 0.5 m/s (0.3 depth times speed).' },
    { in: { depth: '1.5', deepest: '0.4', float: '10', seconds: '25', thigh: '0.6', signs: '' }, out: { Decision: 'Do not cross', 'Depth times speed': '0.60', 'Reasons against': '2' }, why: 'An average of 1.5 m means some of it is at least that deep, whatever was typed for the deepest part. 1.5 x 0.4 = 0.6.' },
  ],
  'star-darkness': [
    { in: { town: 'timaru', date: '2026-12-28' }, out: { 'Fully dark from': '11:50 pm', 'Fully dark until': '3:25 am', 'Hours of full darkness': '3 h 35 min', Sunset: '9:20 pm', Moonlight: 'Bright: hides faint stars while the moon is up' }, why: 'Separate minute-by-minute solar altitude scan: -18° at 23:48.9 and 03:24.2, sunset 21:21.7. The moon is 4 days past full.' },
    { in: { town: 'auckland', date: '2026-06-21' }, out: { 'Fully dark from': '6:45 pm', 'Fully dark until': '6:00 am', 'Hours of full darkness': '11 h 15 min', Sunset: '5:10 pm', Moonlight: 'Some moonlight' }, why: 'Separate scan: 18:44.8, 06:00.8 and sunset 17:11.7. The moon is just before first quarter.' },
    { in: { town: 'timaru', date: '2027-07-04' }, out: { 'Fully dark until': '6:25 am', 'Moon lit at midnight': '0%', Moonlight: 'Dark: good for faint stars' }, why: 'Separate scan: 06:26.4. New moon is on 4 July 2027.' },
    { in: { town: 'auckland', date: '2027-09-25' }, out: { 'Fully dark from': '7:45 pm', 'Fully dark until': '5:40 am', 'Hours of full darkness': '8 h 55 min' }, why: 'Clocks go forward at 2 am on 26 September, so 9 h 55 min by the clock is an hour less in fact, close to the night before (8 h 55 min).' },
  ],
};
export default cases;
