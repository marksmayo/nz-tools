import type { Case, Cases } from '../../src/lib/types';

/** Long routes checked against published distances (Tourism New Zealand and tour operator charts). */
const road = (from: string, to: string, km: string, published: number, sum: string): Case =>
  ({ in: { from, to }, out: { 'Driving distance': `About ${km} km` }, why: `Leg km added by hand: ${sum}. Published chart: ${published} km, within 5%.` });

const cases: Cases = {
  'driving-distance': [
    {
      in: { from: 'auckland', to: 'wellington' },
      out: { 'Driving distance': 'About 650 km', 'Driving time without stops': 'About 7 h 55 min', 'Average speed': '82 km/h', 'Cook Strait ferry': 'Not needed' },
      why: '125 + 153 + 372 = 650 km (published 658). 90 + 110 + 275 = 475 min. 650 / 475 x 60 = 82.1.',
    },
    {
      in: { from: 'auckland', to: 'christchurch' },
      out: { 'Driving distance': 'About 988 km', 'Driving time without stops': 'About 12 h 30 min', 'Cook Strait ferry': 'Yes, 1 crossing', 'Total time with ferry and check-in': 'About 17 h' },
      why: '650 km to Wellington, then 28 + 129 + 181 = 338 from Picton. 475 + 275 = 750 min; plus 210 sailing and 60 check-in = 1,020 min.',
    },
    road('auckland', 'napier', '419', 422, '125 + 153 + 141'),
    road('auckland', 'rotorua', '232', 233, '125 + 107'),
    road('auckland', 'gisborne', '498', 480, '208 + 93 + 197'),
    road('wellington', 'new-plymouth', '355', 352, '195 + 160'),
    road('picton', 'christchurch', '338', 336, '28 + 129 + 181'),
    road('christchurch', 'queenstown', '483', 486, '483'),
    road('picton', 'queenstown', '821', 822, '338 + 483'),
    road('picton', 'invercargill', '905', 895, '338 + 163 + 84 + 113 + 207'),
    road('christchurch', 'dunedin', '360', 362, '163 + 84 + 113'),
    road('christchurch', 'invercargill', '567', 579, '360 + 207'),
    road('dunedin', 'te-anau', '291', 291, '291'),
    road('queenstown', 'te-anau', '171', 170, '171'),
    road('nelson', 'westport', '222', 222, '222'),
    { in: { from: 'nelson', to: 'nelson' }, error: 'Choose two different towns', why: 'There is no trip between a town and itself.' },
  ],
  'straight-line-distance': [
    {
      in: { from: 'wellington', to: 'christchurch' },
      out: { 'Straight-line distance': '305 km', 'In miles': '190 miles', 'In nautical miles': '165 nm', Direction: 'SW', 'True bearing': '214°' },
      why: 'Spherical law of cosines in Python: 305.24 km, bearing 214.4. 305.24 / 1.609344 = 189.7; / 1.852 = 164.8.',
    },
    {
      in: { from: 'auckland', to: 'wellington' },
      out: { 'Straight-line distance': '494 km', Direction: 'S', 'True bearing': '180°' },
      why: 'Spherical law of cosines in Python: 493.6 km, bearing 179.9.',
    },
  ],
  'road-trip-planner': [
    {
      in: { start: 'christchurch', stops: 'Timaru', back: 'true', use: '8', price: '3', hours: '5' },
      out: { 'Total distance': 'About 326 km', 'Total driving time': 'About 4 h 10 min', 'Fuel cost': '$78.24', 'Fuel needed': '26.1 L', 'Driving days needed': '1', 'Cook Strait crossings': '0' },
      why: '163 km and 125 min each way. 326 x 8 / 100 = 26.08 L x $3 = $78.24.',
    },
    {
      in: { start: 'wellington', stops: 'picton, NELSON', back: 'false', use: '10', price: '2.5', hours: '1' },
      out: { 'Total distance': 'About 135 km', 'Total driving time': 'About 1 h 50 min', 'Fuel cost': '$33.75', 'Driving days needed': '2', 'Cook Strait crossings': '1' },
      why: 'The ferry adds no road km. Picton to Nelson is 135 km and 110 min: 13.5 L x $2.50 = $33.75; 1.83 h at 1 h a day is 2 days.',
    },
    { in: { stops: 'Atlantis' }, error: '"Atlantis" is not on our list', why: 'The town does not exist.' },
    { in: { start: 'nelson', stops: 'Nelson' }, error: 'Two stops in a row are the same town', why: 'Starting in Nelson and stopping in Nelson is not a leg.' },
  ],
  'cook-strait-ferry': [
    {
      in: { adults: '2', children: '2', trip: 'return', ferryCar: '250', ferryAdult: '75', ferryChild: '40', flyAdult: '130', flyChild: '110', transfers: '80', hireDays: '5', hireRate: '80' },
      out: { 'Cheaper option': 'Ferry by $630.00', 'Ferry with your car': '$810.00', 'Flying and hiring': '$1,440.00', 'Ferry cost per person': '$202.50', 'Flying cost per person': '$360.00' },
      why: 'Ferry 2 x (250 + 75 + 80) = 810. Flying 2 x (260 + 220) + 80 + 400 = 1,440.',
    },
    {
      in: { adults: '1', children: '0', trip: 'single', ferryCar: '250', flyAdult: '100', transfers: '40', hireDays: '0' },
      out: { 'Cheaper option': 'Flying by $110.00' }, why: '250 against 100 + 40 = 140.',
    },
    {
      in: { adults: '1', children: '0', trip: 'single', ferryCar: '100', flyAdult: '100', transfers: '0', hireDays: '0' },
      out: { 'Cheaper option': 'They cost the same' }, why: '$100 either way.',
    },
  ],
  'drive-or-fly': [
    {
      in: { from: 'auckland', to: 'wellington', people: '2', perKm: '0.3', airfare: '150', transfers: '80', ground: '150', breaks: '15' },
      out: { Cheaper: 'Driving by $185.00', Faster: 'Flying by 4 h 41 min', 'Driving cost': '$195.00', 'Flying cost': '$380.00', 'Driving time door to door': '8 h 40 min', 'Flying time door to door': '3 h 59 min' },
      why: '650 x 0.30 = 195; 2 x 150 + 80 = 380. 475 + 3 breaks x 15 = 520 min. 493.6 km at 500 km/h is 59.2 + 30 + 150 = 239.2 min.',
    },
    {
      in: { from: 'auckland', to: 'christchurch', people: '1', perKm: '0.3', ferry: '400', airfare: '150', transfers: '80', breaks: '15' },
      out: { Cheaper: 'Flying by $466.40', 'Driving cost': '$696.40', 'Driving time door to door': '18 h 30 min' },
      why: '988 x 0.30 + 400 ferry = 696.40 against 230. 1,020 min + 6 breaks x 15 = 1,110 min.',
    },
    {
      in: { from: 'napier', to: 'hastings', people: '1', perKm: '0.3', airfare: '150', transfers: '80' },
      out: { Cheaper: 'Driving by $224.00', 'Driving time door to door': '25 min' }, why: '20 km x 0.30 = $6 against $230, and a 25 minute drive beats airport time.',
    },
  ],
  'flight-time': [
    {
      in: { from: 'akl', to: 'singapore', date: '2027-07-01', time: '10:00', stop: '0' },
      out: { 'Estimated flying time': '10 h 24 min', Distance: '8,409 km', 'Lands (local time)': '4:24 pm, 1 July 2027', 'Likely needs a stop': 'Not for range' },
      why: 'Python: 8,409 km; 30 + 8,409 / 850 x 60 = 623.6 min. 10:00 NZST + 10:24 = 20:24, less 4 hours for Singapore = 16:24.',
    },
    {
      in: { from: 'akl', to: 'london', date: '2027-01-15', time: '20:00', stop: '3' },
      out: { 'Estimated flying time': '22 h 6 min', 'Total travel time': '25 h 6 min', 'Lands (local time)': '8:06 am, 16 January 2027', 'Likely needs a stop': 'Yes' },
      why: 'Python: 18,364 km is 1,326.3 min, plus 180. 20:00 NZDT is 07:00 GMT; plus 25 h 6 min is 08:06 the next day.',
    },
  ],
  'flight-emissions': [
    {
      in: { from: 'akl', to: 'london', cabin: 'economy', people: '1', back: 'true' },
      out: { 'Total emissions': '4,299 kg CO2e', 'Distance flown per person': '36,728 km', 'Same as driving': '21,493 km in a petrol car', 'Factor used': '0.117 kg per passenger km' },
      why: 'Python: 2 x 18,363.92 km x 0.11704 = 4,298.6 kg; / 0.2 = 21,493 km.',
    },
    {
      in: { from: 'akl', to: 'sydney', cabin: 'business', people: '2', back: 'false' },
      out: { 'Total emissions': '815 kg CO2e', 'Per person': '407 kg CO2e', 'Factor used': '0.189 kg per passenger km' },
      why: 'Under 3,700 km, so short-haul: 2,159.59 km x 0.18863 = 407.4 kg each.',
    },
  ],
  'trip-carbon': [
    {
      in: { from: 'auckland', to: 'wellington', people: '2', car: '0.2', ev: '0.02', bus: '0.05', train: '0.03', plane: '0.115' },
      out: { 'Lowest emissions': 'Electric car, 13 kg', 'Petrol car': '130 kg CO2e', Coach: '65 kg CO2e', Train: '39 kg CO2e', Plane: '114 kg CO2e' },
      why: '650 km: x 0.2 = 130, x 0.02 = 13, x 0.05 x 2 = 65, x 0.03 x 2 = 39. Plane 493.6 x 0.115 x 2 = 113.5.',
    },
    {
      in: { from: 'nelson', to: 'wellington', people: '1', car: '0.2', train: '0', plane: '0.115' },
      out: { 'Lowest emissions': 'Train, 0 kg', 'Petrol car': '27 kg CO2e', Plane: '14 kg CO2e' },
      why: 'Road is 135 km to Picton: x 0.2 = 27. Straight line 124.7 km x 0.115 = 14.3.',
    },
  ],
  'campervan-cost': [
    {
      in: { days: '10', people: '2', hire: '180', insurance: '35', km: '1500', fuel: 'diesel', use: '11', price: '3', ruc: '76', paid: '6', site: '30' },
      out: { 'Total trip cost': '$3,119.00', 'Cost per day': '$311.90', 'Cost per person per day': '$155.95', Fuel: '$495.00', 'Road user charges': '$114.00', Campsites: '$360.00' },
      why: '1,800 + 350 + 15 x 11 x 3 = 495 + 1.5 x 76 = 114 + 6 x 30 x 2 = 360, total 3,119.',
    },
    {
      in: { days: '2', people: '1', hire: '0', insurance: '0', km: '100', fuel: 'petrol', use: '10', price: '2.5', paid: '0' },
      out: { 'Total trip cost': '$25.00', 'Road user charges': '$0.00' }, why: '10 L x $2.50 = $25, and petrol vehicles do not pay road user charges.',
    },
    { in: { days: '1', hire: '0', insurance: '0', km: '0', paid: '0' }, out: { 'Total trip cost': '$0.00' }, why: 'Nothing spent, nothing to share out.' },
    { in: { days: '3', paid: '3' }, error: 'A 3 day trip has 2 nights', why: 'Three days hold two nights, so three nights cannot fit.' },
  ],
  'holiday-budget': [
    {
      in: { people: '4', nights: '7', fares: '400', transport: '600', room: '250', food: '50', fun: '30', spare: '10', saved: '1000', today: '2027-01-15', months: '6' },
      out: { 'Total budget': '$7,161.00', 'Per person': '$1,790.25', 'Per person per day': '$223.78', 'Left to save': '$6,161.00', 'Save each week': '$238.27', Leaving: '15 July 2027' },
      why: '1,600 + 600 + 1,750 + 1,600 + 960 = 6,510 x 1.1 = 7,161. 15 January to 15 July is 181 days: 6,161 x 7 / 181 = 238.27.',
    },
    {
      in: { people: '1', nights: '1', fares: '100', transport: '0', room: '0', food: '0', fun: '0', spare: '0', saved: '500', today: '2027-01-15' },
      out: { 'Total budget': '$100.00', 'Left to save': '$0.00', 'Save each week': '$0.00' }, why: '$500 saved already covers the $100 fare.',
    },
    { in: { fares: '0', transport: '0', room: '0', food: '0', fun: '0', today: '2027-01-15' }, error: 'Enter at least one cost', why: 'There is nothing to budget.' },
  ],
  'annual-pass-value': [
    {
      in: { season: '900', day: '160', perk: '0', days: '6', closed: '1' },
      out: { 'Break-even': '6 days', Verdict: 'Day passes, cheaper by $100.00', 'Days you would get': '5 days', 'Season pass cost per day': '$180.00' },
      why: '900 / 160 = 5.6, so 6 days. Five days of day passes cost 800, which is 100 less.',
    },
    {
      in: { season: '600', day: '100', perk: '20', days: '10', closed: '0' },
      out: { 'Break-even': '5 days', Verdict: 'Season pass, ahead by $600.00', 'Season pass cost per day': '$60.00' }, why: '600 / 120 = 5. 10 x 120 - 600 = 600.',
    },
    { in: { season: '600', day: '100', perk: '0', days: '1', closed: '2' }, out: { Verdict: 'Day passes, cheaper by $600.00', 'Season pass cost per day': 'No days skied' }, why: 'More days lost than planned leaves none.' },
    { in: { day: '0', perk: '0' }, error: 'above $0', why: 'A pass that saves nothing each day never breaks even.' },
  ],
  'overseas-card-fees': [
    {
      in: { spend: '3000', cash: '500', times: '3', feeA: '2.1', atmA: '7.5', feeB: '0.5', atmB: '5', fixedB: '10', dcc: '5' },
      out: { 'Cheaper card': 'Card B by $53.50', 'Card A fees': '$96.00', 'Card B fees': '$42.50', 'Card A fees as a share': '2.74%', 'Card B fees as a share': '1.21%', 'Cost of paying in NZ dollars': '$150.00' },
      why: 'A: 3,500 x 2.1% = 73.50 + 22.50 = 96. B: 17.50 + 15 + 10 = 42.50. 3,000 x 5% = 150.',
    },
    { in: { spend: '0', cash: '0', times: '0', fixedB: '10' }, out: { 'Cheaper card': 'Card A by $10.00', 'Card A fees as a share': 'No spending' }, why: 'With no spending only card B has a cost, its $10 fee.' },
    { in: { spend: '0', cash: '0', times: '0', fixedB: '0' }, out: { 'Cheaper card': 'Both cost the same' }, why: 'Neither card charges anything.' },
  ],
  'world-clock-meeting': [
    {
      in: { date: '2027-07-01', time: '09:00', cities: 'sydney' },
      out: {
        'Places in work hours': '1 of 2', Sydney: '7:00 am, Thursday, 1 July 2027', 'Places those times suit': '2 of 2',
        'Best New Zealand start times': '10:00 am, 11:00 am, 12:00 pm, 1:00 pm, 2:00 pm, 3:00 pm, 4:00 pm, 5:00 pm',
      },
      why: 'In winter Sydney is 2 hours behind, so 8 am to 6 pm there is 10 am to 8 pm here. It overlaps our day from 10 am to 6 pm.',
    },
    {
      in: { date: '2027-07-01', time: '09:00', cities: 'london,losangeles' },
      out: { 'Places in work hours': '2 of 3', London: '10:00 pm, Wednesday, 30 June 2027', 'Los Angeles': '2:00 pm, Wednesday, 30 June 2027', 'Places those times suit': '2 of 3' },
      why: 'NZST is UTC+12, London summer time UTC+1 (11 behind) and Los Angeles UTC-7 (19 behind). Checked with Python zoneinfo.',
    },
    { in: { date: '2027-01-15', time: '09:00', cities: 'sydney' }, out: { Sydney: '7:00 am, Friday, 15 January 2027' }, why: 'Both have daylight saving in January, so the gap stays 2 hours.' },
    { in: { date: '2027-07-01', cities: '' }, error: 'Choose at least one city', why: 'Nothing to compare.' },
  ],
  'jet-lag': [
    {
      in: { city: 'losangeles', way: 'out', date: '2027-07-01', days: '14' },
      out: { 'Rough recovery time': '5 days', 'Body clock shift': '5 hours', 'Which way': 'Earlier: sleep and wake sooner', 'Days left once adjusted': '9 days' },
      why: 'UTC+12 to UTC-7 is 19 hours behind, the same clock as 5 hours ahead. One day for each hour earlier is 5.',
    },
    {
      in: { city: 'losangeles', way: 'home', date: '2027-07-01', days: '2' },
      out: { 'Rough recovery time': '4 days', 'Which way': 'Later: stay up and sleep in', 'Days left once adjusted': '0 days' }, why: '5 hours later x 2/3 = 3.3, rounded up to 4.',
    },
    { in: { city: 'nadi', way: 'out', date: '2027-07-01', days: '7' }, out: { 'Rough recovery time': '0 days', 'Which way': 'No change' }, why: 'Fiji is UTC+12 all year, the same as New Zealand in winter.' },
  ],
  antipodes: [
    {
      in: { mode: 'town', place: 'wellington' },
      out: { 'Opposite point': '41.29° N, 5.22° W', 'Nearest listed place': 'Alaejos, Spain', 'Distance from the opposite point': '3 km', 'Direction from the opposite point': 'NNE' },
      why: '41.287 S becomes N; 174.776 - 180 = -5.224. Python: 2.5 km to Alaejos on a bearing of 13 degrees.',
    },
    {
      in: { mode: 'town', place: 'auckland' },
      out: { 'Nearest listed place': 'Ronda, Spain', 'Distance from the opposite point': '13 km', 'Direction from the opposite point': 'SSE' }, why: 'Python: 36.848 N, 5.237 W is 13.4 km from Ronda, bearing 152.',
    },
    { in: { mode: 'point', lat: '10', lon: '-170' }, out: { 'Opposite point': '10.00° S, 10.00° E' }, why: 'North becomes south and -170 + 180 = 10.' },
  ],
  'walking-time-city': [
    {
      in: { km: '5', climb: '0', walk: 'normal', bike: 'normal', weight: '80', leave: '08:00' },
      out: { 'Walking time': '1 h', 'Cycling time': '18 min', 'Walk arrives': '9:00 am', 'Bike arrives': '8:18 am', 'Energy walking': '280 kcal (1,172 kJ)', 'Energy cycling': '160 kcal (669 kJ)' },
      why: '5 / 5 = 1 h x 3.5 x 80 = 280 kcal x 4.184 = 1,171.5 kJ. 5 / 17 h = 17.6 min x 6.8 x 80 = 160 kcal.',
    },
    {
      in: { km: '4', climb: '100', walk: 'slow', bike: 'slow', weight: '60', leave: '23:30' },
      out: { 'Walking time': '1 h 10 min', 'Cycling time': '27 min', 'Walk arrives': '12:40 am (next day)', 'Energy walking': '210 kcal (879 kJ)' },
      why: '60 min + 100 / 10 = 70 min; 3 x 60 x 70 / 60 = 210 kcal = 878.6 kJ. Bike 17.1 + 10 = 27.1 min.',
    },
  ],
  'public-transport-cap': [
    {
      in: { fare: '5', trips: '12', cap: '50', weeks: '46', drive: '15' },
      out: { 'You pay each week': '$50.00', 'Saved by the cap each week': '$10.00', 'Trips to reach the cap': '10 trips', 'Cost per trip': '$4.17', 'Cost for the year': '$2,300.00', 'Driving instead each week': '$90.00' },
      why: '12 x 5 = 60, capped at 50. 50 / 12 = 4.17; 50 x 46 = 2,300; 6 days x 15 = 90.',
    },
    { in: { fare: '4', trips: '5', cap: '50' }, out: { 'You pay each week': '$20.00', 'Trips to reach the cap': '13 trips', 'Cost per trip': '$4.00' }, why: '5 x 4 = 20, and 50 / 4 = 12.5 rounds up to 13.' },
    { in: { trips: '0' }, out: { 'You pay each week': '$0.00', 'Cost per trip': 'No trips' }, why: 'No travel, no fare.' },
  ],
  'airport-arrival': [
    {
      in: { depart: '07:00', flight: '120', travel: '45', traffic: '25', parking: '15', ready: '45' },
      out: { 'Leave home by': '3:48 am', 'Start getting ready by': '3:03 am', 'Arrive at the airport by': '4:45 am', 'Be in the terminal by': '5:00 am', 'Home to take-off': '3 h 12 min' },
      why: '07:00 - 2 h = 05:00, - 15 = 04:45, - 57 (45 x 1.25 = 56.25 rounded up) = 03:48, - 45 = 03:03.',
    },
    {
      in: { depart: '01:00', flight: '180', travel: '60', traffic: '0', parking: '0', ready: '0' },
      out: { 'Leave home by': '9:00 pm (day before)', 'Be in the terminal by': '10:00 pm (day before)' }, why: 'Four hours before 1 am is 9 pm the night before.',
    },
    {
      in: { depart: '00:00', flight: '60', travel: '1440', traffic: '100', parking: '0', ready: '0' },
      out: { 'Leave home by': '11:00 pm (3 days before)' }, why: '1 h + 48 h before midnight is 49 hours: 11 pm three calendar days earlier.',
    },
  ],
  'luggage-allowance': [
    {
      in: { length: '55', width: '38', depth: '23', weight: '7', rule: 'airnzCarry' },
      out: { Result: 'Within the limits', 'Linear size': '116 cm', 'Size limit': '118 cm linear', Weight: '0 kg to spare', Volume: '48 L' }, why: '55 + 38 + 23 = 116, under 118. 55 x 38 x 23 / 1,000 = 48.07 L.',
    },
    {
      in: { length: '55', width: '38', depth: '23', weight: '8', rule: 'jetstar' },
      out: { Result: 'Over the limit on size and weight', 'Size limit': '56 x 36 x 23 cm', Weight: '1 kg over' }, why: '38 is wider than 36, and 8 kg is over 7.',
    },
    {
      in: { length: '80', width: '50', depth: '30', weight: '20', rule: 'custom', maxLinear: '158', maxWeight: '23' },
      out: { Result: 'Over the limit on size', 'Linear size': '160 cm', Weight: '3 kg to spare' }, why: '80 + 50 + 30 = 160, over 158.',
    },
    { in: { length: '70', width: '45', depth: '30', weight: '25', rule: 'airnzChecked' }, out: { Result: 'Over the limit on weight', Weight: '2 kg over' }, why: '145 cm fits 158, but 25 kg is over 23.' },
  ],
  'driving-breaks': [
    {
      in: { mode: 'towns', from: 'auckland', to: 'wellington', leave: '08:00', every: '2', rest: '15' },
      out: { 'Arrive at': '4:40 pm', Breaks: '3', 'Driving time': '7 h 55 min', 'Total time': '8 h 40 min', 'Arrival without breaks': '3:55 pm' },
      why: '475 min has breaks after 2, 4 and 6 hours. 475 + 45 = 520 min after 8 am.',
    },
    { in: { mode: 'time', hours: '10', leave: '20:00', every: '2', rest: '30' }, out: { 'Arrive at': '8:00 am (next day)', Breaks: '4' }, why: '10 h has breaks at 2, 4, 6 and 8 h (you arrive at 10). 10 h + 2 h = 12 h.' },
    { in: { mode: 'time', hours: '48', leave: '00:00', rest: '0' }, out: { 'Arrive at': '12:00 am (2 days later)' }, why: '48 hours after midnight is midnight two days on.' },
    { in: { mode: 'time', hours: '1', leave: '09:00' }, out: { 'Arrive at': '10:00 am', Breaks: '0' }, why: 'A one hour drive needs no break.' },
    { in: { mode: 'towns', from: 'wellington', to: 'nelson' }, error: 'Cook Strait ferry', why: 'The drive is split by the sailing.' },
  ],
  'halfway-point': [
    {
      in: { from: 'auckland', to: 'wellington' },
      out: { 'Best town to meet': 'Taupō', 'First person travels': '3 h 20 min, 278 km', 'Second person travels': '4 h 35 min, 372 km', 'Direct trip': '7 h 55 min, 650 km', 'Midpoint by road': '325 km from Auckland' },
      why: 'Longer drives: Taupō 275 min, Rotorua 335, Whanganui 345, Palmerston North 380. Taupō is lowest.',
    },
    {
      in: { from: 'nelson', to: 'blenheim' },
      out: { 'Best town to meet': 'No listed town in between', 'First person travels': '48 min', 'Midpoint by road': '58 km from Nelson' }, why: 'Picton is 110 min from Nelson, longer than the direct 95. Half of 95 is 47.5 and half of 115 km is 57.5.',
    },
    { in: { from: 'wellington', to: 'blenheim' }, out: { 'Best town to meet': 'Picton', 'First person travels': '4 h 30 min, 0 km', 'Second person travels': '25 min, 28 km' }, why: 'The sailing and check-in take 270 min, then Blenheim is 25 min from Picton.' },
  ],
  'extreme-points': [
    {
      in: { from: 'auckland' },
      out: { 'Closest extreme': 'Surville Cliffs (northernmost mainland)', 'Furthest extreme': 'West Cape (westernmost mainland)', 'Straight line to Cape Reinga': '329 km', 'Straight line to Bluff': '1,207 km', 'Road to Cape Reinga': 'About 424 km', 'Road to Bluff': 'About 1,582 km plus the ferry' },
      why: 'Python distances: 315.7 km to Surville Cliffs, 1,222.7 to West Cape. Road 158 + 155 + 111 = 424; 650 + 905 + 27 = 1,582.',
    },
    {
      in: { from: 'invercargill' },
      out: { 'Closest extreme': 'Bluff', 'Furthest extreme': 'Surville Cliffs (northernmost mainland)', 'Road to Bluff': 'About 27 km', 'Road to Cape Reinga': 'About 1,979 km plus the ferry' },
      why: 'Python: Bluff 20.8 km, Surville Cliffs 1,392.7 km. Road 905 + 650 + 313 + 111 = 1,979.',
    },
  ],
  'speed-limit-conversion': [
    {
      in: { find: 'speed', km: '125', hours: '1', mins: '30' },
      out: { 'Average speed': '83.3 km/h', 'Travel time': '1 h 30 min', 'In miles per hour': '51.8 mph', 'Distance covered each second': '23.1 m', Pace: '0.72 min per km' }, why: '125 / 1.5 = 83.33; / 1.609344 = 51.78; / 3.6 = 23.15; 60 / 83.33 = 0.72.',
    },
    { in: { find: 'time', km: '240', speed: '80' }, out: { 'Travel time': '3 h', Distance: '240 km' }, why: '240 / 80 = 3.' },
    { in: { find: 'distance', hours: '2', mins: '15', speed: '100' }, out: { Distance: '225 km' }, why: '2.25 h x 100 = 225.' },
    { in: { find: 'speed', hours: '0', mins: '0' }, error: 'longer than 0 minutes', why: 'Speed over no time has no answer.' },
  ],
  'passport-expiry': [
    {
      in: { today: '2027-01-15', expiry: '2028-06-01', arrive: '2028-01-10', back: '2028-01-20', rule: '6', from: 'back', wait: '28' },
      out: { Result: 'Renew before you travel', 'Must be valid until': '20 July 2028', Margin: '49 days short', 'Last date this passport meets the rule': '1 December 2027', 'Apply for a new one by': '13 December 2027' },
      why: '20 January + 6 months = 20 July. 1 June to 20 July is 29 + 20 = 49 days. 10 January - 28 days = 13 December.',
    },
    {
      in: { today: '2027-01-15', expiry: '2029-01-20', arrive: '2028-01-10', back: '2028-01-20', rule: '6', from: 'arrive' },
      out: { Result: 'Your passport lasts long enough', 'Must be valid until': '10 July 2028', Margin: '194 days to spare', 'Apply for a new one by': 'Not needed for this trip' }, why: '10 July to 20 January is 21 + 31 + 30 + 31 + 30 + 31 + 20 = 194 days.',
    },
    {
      in: { today: '2027-01-15', expiry: '2028-01-20', arrive: '2028-01-10', back: '2028-01-20', rule: '0', from: 'arrive' },
      out: { Result: 'Your passport lasts long enough', 'Must be valid until': '20 January 2028', Margin: '0 days to spare' }, why: 'It still has to cover the stay, which ends on 20 January.',
    },
    {
      in: { today: '2027-01-15', expiry: '2027-01-01', arrive: '2027-01-20', back: '2027-01-25', rule: '3' },
      out: { Result: 'Renew before you travel', 'Apply for a new one by': 'Now, and ask about urgent service' }, why: '28 days before 20 January has already gone.',
    },
    { in: { today: '2027-01-15', arrive: '2027-03-10', back: '2027-03-01' }, error: 'must be on or after the date you arrive', why: 'You cannot leave before you arrive.' },
  ],
  'nz-size-comparison': [
    {
      in: { part: 'nz', place: 'uk' },
      out: { 'Size comparison': 'All of New Zealand is 1.1 times the size', 'As a share of the other place': '110%', Difference: '24,400 km²' }, why: '268,000 / 243,600 = 1.1002; 268,000 - 243,600 = 24,400.',
    },
    {
      in: { part: 'north', place: 'japan' },
      out: { 'Size comparison': 'The other place is 3.32 times the size', 'As a share of the other place': '30.1%', 'North Island': '113,700 km²', 'Other place': 'Japan, 378,000 km²' }, why: '378,000 / 113,700 = 3.3245 and 113,700 / 378,000 = 30.08%.',
    },
  ],
};
export default cases;
