import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'fuel-cost': [
    {
      in: { km: '200', back: 'true', use: '7.5', price: '2', tank: '50' },
      out: { 'Fuel cost': '$60.00', 'Fuel used': '30 litres', 'Total distance': '400 km', 'Cost per kilometre': '15c', 'Tanks of fuel': '0.6' },
      why: '400 km x 7.5 / 100 = 30 L x $2 = 60.',
    },
    {
      in: { km: '100', back: 'false', use: '10', price: '3', tank: '50' },
      out: { 'Fuel cost': '$30.00', 'Fuel used': '10 litres', 'Cost per kilometre': '30c', 'Tanks of fuel': '0.2' },
      why: '100 km at 10 L/100 km = 10 L x $3 = 30, a fifth of a tank.',
    },
  ],
  'fuel-economy': [
    {
      in: { start: '84200', end: '84800', litres: '48', price: '2.5', km: '10000' },
      out: { 'Fuel use': '8 L/100 km', 'Kilometres per litre': '12.5', 'Miles per gallon (imperial)': '35.3', 'Fuel cost per 100 km': '$20.00', 'Fuel cost a year': '$2,000', 'Distance on this tank': '600 km' },
      why: '48 / 6 = 8. mpg = 282.48 / 8 = 35.3. 8 x 2.5 = 20 per 100 km.',
    },
    {
      in: { start: '0', end: '500', litres: '50', price: '3', km: '15000' },
      out: { 'Fuel use': '10 L/100 km', 'Miles per gallon (imperial)': '28.2', 'Fuel cost a year': '$4,500' },
      why: '282.48 / 10 = 28.2 mpg. 1,500 L x $3 = 4,500.',
    },
    { in: { start: '500', end: '500' }, error: 'must be higher than the first', why: 'No distance means no fuel economy.' },
  ],
  'ruc-cost': [
    {
      in: { type: 'light', km: '11000', buys: '1', fee: '12' },
      out: { 'Total to pay': '$848.00', RUC: '$836.00', Fees: '$12.00', 'Units to buy': '11 x 1,000 km', 'Cost per kilometre': '7.71c' },
      why: '11 x 76 = 836 + 12 = 848. / 11,000 km = 7.709c.',
    },
    {
      in: { type: 'plugin', km: '10500', buys: '2', fee: '10' },
      out: { 'Total to pay': '$438.00', RUC: '$418.00', Fees: '$20.00', 'Units to buy': '11 x 1,000 km', 'Cost per kilometre': '3.98c' },
      why: '10,500 rounds up to 11 units x 38 = 418, plus two fees of 10.',
    },
    { in: { type: 'custom', rate: '200', km: '5000', buys: '1', fee: '0' }, out: { 'Total to pay': '$1,000.00', 'Cost per kilometre': '20c' }, why: '5 units x 200 = 1,000.' },
  ],
  'ruc-remaining': [
    {
      in: { odometer: '61000', end: '63000', week: '200', date: '2026-12-01', type: 'light' },
      out: { 'RUC left': '2,000 km', 'Likely to run out': 'Tuesday, 9 February 2027', 'Weeks left': '10', 'RUC used a month': '$65.87' },
      why: '2,000 / 200 = 10 weeks = 70 days after 1 December. 10,400 km x 7.6c / 12 = 65.87.',
    },
    {
      in: { odometer: '64500', end: '63000', date: '2026-12-01', type: 'plugin' },
      out: { 'RUC left': 'Overdue by 1,500 km', 'Units needed to catch up': '2 x 1,000 km', 'Cost to catch up': '$76.00 plus fees' },
      why: '1,500 km over needs 2 units x 38 = 76.',
    },
    {
      in: { odometer: '63000', end: '63000', date: '2026-12-01', type: 'light' },
      out: { 'RUC left': 'None: buy more before driving', 'Units needed to catch up': '1 x 1,000 km', 'Cost to catch up': '$76.00 plus fees' },
      why: 'Exactly at the end, so at least one unit at 76 is needed.',
    },
  ],
  'ev-vs-petrol': [
    {
      in: { km: '10000', litres: '8', petrol: '3', kwh: '18', home: '30', share: '0', fast: '85' },
      out: { 'Cheaper to run': 'EV, by $1,100 a year', 'EV per 100 km': '$13.00', 'Petrol per 100 km': '$24.00', 'EV a year': '$1,300', 'Petrol a year': '$2,400', 'Petrol price where they match': '$1.63 a litre' },
      why: '18 x 30c = 5.40 + RUC 7.60 = 13. Petrol 8 x 3 = 24. Gap 11 x 100 = 1,100. 13 / 8 = 1.625.',
    },
    {
      in: { km: '10000', litres: '8', petrol: '1', kwh: '18', share: '100', fast: '100' },
      out: { 'Cheaper to run': 'Petrol, by $1,760 a year', 'EV per 100 km': '$25.60', 'Petrol per 100 km': '$8.00' },
      why: '18 x $1 + 7.60 = 25.60 against 8. Gap 17.60 x 100 = 1,760.',
    },
  ],
  'ev-charging-cost': [
    {
      in: { battery: '60', from: '20', to: '80', loss: '10', home: '30', night: '20', fast: '80', use: '18' },
      out: { 'Cost at home': '$12.00', 'Cost at the night rate': '$8.00', 'Cost at a public charger': '$28.80', 'Range added': '200 km', 'Power from the wall': '40 kWh' },
      why: '36 kWh added / 0.9 = 40 from the wall. 40 x 30c = 12, x 20c = 8. 36 x 80c = 28.80. 36 / 0.18 = 200 km.',
    },
    {
      in: { battery: '50', from: '0', to: '100', loss: '0', home: '40', night: '10', fast: '100', use: '20' },
      out: { 'Cost at home': '$20.00', 'Cost at the night rate': '$5.00', 'Cost at a public charger': '$50.00', 'Range added': '250 km' },
      why: '50 kWh with no loss at 40c, 10c and $1. 50 / 0.2 = 250 km.',
    },
    { in: { from: '80', to: '80' }, error: 'must be higher than the level', why: 'Nothing to charge.' },
  ],
  'ev-charging-time': [
    {
      in: { battery: '60', from: '20', to: '80', charger: 'wall', ac: '7.4' },
      out: { 'Charging time': '5 h 24 min', 'Energy added': '36 kWh', 'Average rate into the battery': '6.7 kW' },
      why: '36 kWh / (7.4 x 0.9 = 6.66 kW) = 5.405 h = 324 min.',
    },
    {
      in: { battery: '60', from: '20', to: '90', charger: 'dc50', dc: '80' },
      out: { 'Charging time': '58 min', 'Energy added': '42 kWh', 'Average rate into the battery': '43.8 kW' },
      why: '60% at 50 kW is 43.2 min, the last 10% at 25 kW is 14.4 min: 57.6 min. 42 kWh / 0.96 h = 43.75.',
    },
    {
      in: { battery: '60', from: '85', to: '100', charger: 'dc150', dc: '80' },
      out: { 'Charging time': '14 min', 'Energy added': '9 kWh', 'Average rate into the battery': '40 kW' },
      why: 'All above 80%, so 9 kWh at 40 kW = 13.5 min.',
    },
    { in: { from: '90', to: '50' }, error: 'must be higher than the level', why: 'You cannot charge downwards.' },
  ],
  'ev-payback': [
    {
      in: { premium: '8000', km: '10000', litres: '8', petrol: '3', kwh: '18', power: '30', service: '250', extra: '150', years: '10' },
      out: { 'Payback time': '6.7 years', 'Saving a year': '$1,200', 'Ahead after your chosen years': '$4,000', 'Petrol avoided a year': '$2,400', 'Power and RUC a year': '$1,300' },
      why: 'Petrol 2,400 - power 540 - RUC 760 + 250 - 150 = 1,200. 8,000 / 1,200 = 6.67.',
    },
    {
      in: { premium: '8000', km: '10000', litres: '8', petrol: '1', kwh: '18', power: '30', service: '0', extra: '0', years: '5' },
      out: { 'Payback time': 'Never at these prices', 'Saving a year': '-$500', 'Ahead after your chosen years': '-$10,500' },
      why: '800 - 1,300 = -500 a year, x 5 - 8,000 = -10,500.',
    },
  ],
  'hybrid-payback': [
    {
      in: { extra: '3000', km: '10000', petrol: '7.5', hybrid: '4.5', price: '3' },
      out: { 'Payback time': '3.3 years', 'Payback distance': '33,333 km', 'Fuel saving a year': '$900', 'Petrol saved a year': '300 litres' },
      why: '3 L x 100 = 300 L x $3 = 900. 3,000 / 900 = 3.33 years x 10,000 km.',
    },
    { in: { price: '0' }, out: { 'Payback time': 'Never at these prices', 'Payback distance': 'Never at these prices' }, why: 'Free petrol saves nothing.' },
    { in: { petrol: '5', hybrid: '5' }, error: 'should use less fuel', why: 'Same fuel use means no saving.' },
  ],
  'diesel-vs-petrol': [
    {
      in: { km: '15000', dieselUse: '7.5', diesel: '2', petrolUse: '10.5', petrol: '3', fixed: '200' },
      out: { 'Cheaper at your distance': 'Diesel, by $1,135 a year', 'Break-even distance': '2,247 km a year', 'Diesel per 100 km with RUC': '$22.60', 'Petrol per 100 km': '$31.50', 'Diesel a year': '$3,590', 'Petrol a year': '$4,725' },
      why: 'Diesel 15 + 7.60 = 22.60 per 100 km x 150 + 200 = 3,590. Petrol 31.50 x 150 = 4,725. 200 / 0.089 = 2,247.',
    },
    {
      in: { km: '10000', dieselUse: '10', diesel: '3', petrolUse: '8', petrol: '2', fixed: '100' },
      out: { 'Cheaper at your distance': 'Petrol, by $2,260 a year', 'Break-even distance': 'Petrol is cheaper at any distance' },
      why: 'Diesel 37.60 x 100 + 100 = 3,860 against petrol 16 x 100 = 1,600.',
    },
  ],
  'car-running-cost': [
    {
      in: { km: '10000', use: '8', price: '2.5', value: '20000', dep: '10', insurance: '800', rego: '200', ruc: '0', wof: '100', service: '900' },
      out: { 'Total cost a year': '$6,000', 'Cost a week': '$115.38', 'Cost per kilometre': '$0.60', 'Cash cost without depreciation': '$4,000' },
      why: '2,000 depreciation + 2,000 fuel + 800 + 300 + 900 = 6,000.',
    },
    {
      in: { km: '10000', use: '10', price: '2', value: '0', dep: '10', insurance: '0', rego: '0', ruc: '76', wof: '0', service: '240' },
      out: { 'Total cost a year': '$3,000', 'Cost a week': '$57.69', 'Cost per kilometre': '$0.30', 'Cash cost without depreciation': '$3,000' },
      why: '2,000 fuel + 760 RUC + 240 = 3,000.',
    },
  ],
  'car-depreciation': [
    {
      in: { price: '40000', isNew: 'true', first: '20', later: '10', years: '3' },
      out: { 'Value at the end': '$25,920', 'Value lost': '$14,080', 'Share of value kept': '64.8%', 'Average loss a year': '$4,693', 'Loss in the first year': '$8,000' },
      why: '40,000 x 0.8 x 0.9 x 0.9 = 25,920.',
    },
    {
      in: { price: '20000', isNew: 'false', first: '20', later: '15', years: '2' },
      out: { 'Value at the end': '$14,450', 'Value lost': '$5,550', 'Average loss a year': '$2,775', 'Loss in the first year': '$3,000' },
      why: '20,000 x 0.85 x 0.85 = 14,450.',
    },
  ],
  'speeding-fine': [
    {
      in: { limit: '50', speed: '62', how: 'officer' },
      out: { Fine: '$80', 'Demerit points': '20 points', 'Over the limit by': '12 km/h', '28-day roadside suspension': 'No' },
      why: '12 over is in the 11 to 15 band: $80, and the over 10 to 20 band: 20 points.',
    },
    {
      in: { limit: '100', speed: '110', how: 'officer' },
      out: { Fine: '$30', 'Demerit points': '10 points' },
      why: 'Exactly 10 over is still the first band.',
    },
    {
      in: { limit: '50', speed: '92', how: 'camera' },
      out: { Fine: '$510', 'Demerit points': 'None from a camera', '28-day roadside suspension': 'No' },
      why: '42 over is in the 41 to 45 band. Camera notices carry no points and no roadside suspension.',
    },
    {
      in: { limit: '100', speed: '142', how: 'officer' },
      out: { Fine: '$510', 'Demerit points': '50 points', '28-day roadside suspension': 'Yes, on a permanent limit' },
      why: '42 over: over 35 is 50 points and over 40 can be suspended on the spot.',
    },
    {
      in: { limit: '50', speed: '105', how: 'officer' },
      out: { Fine: 'Set by a court', 'Demerit points': 'Decided with the court case' },
      why: '55 over is past the last infringement band of 50.',
    },
    { in: { limit: '50', speed: '50' }, error: 'not over the limit', why: 'At the limit there is no offence.' },
  ],
  'demerit-points': [
    {
      in: { offences: '2026-08-01 50\n2024-12-10 35\n2026-04-10 40', date: '2026-12-28' },
      out: { 'Active points': '90', Status: '10 points from suspension', 'Next points drop off': 'Monday, 10 April 2028', 'Expired points': '35' },
      why: 'The December 2024 points ended on 10 December 2026. 40 + 50 = 90, and the April 2026 lot goes first.',
    },
    {
      in: { offences: '2026-03-01 50\n2026-08-01 50', date: '2026-12-28' },
      out: { 'Active points': '100', Status: 'At 100 or more: three-month suspension', 'Next points drop off': 'Wednesday, 1 March 2028' },
      why: '50 + 50 = 100, which reaches the suspension level.',
    },
    { in: { offences: '2020-01-01 20', date: '2026-12-28' }, out: { 'Active points': '0', 'Next points drop off': 'No active points', 'Expired points': '20' }, why: 'A 2020 offence ended in 2022.' },
    { in: { offences: 'yesterday 20', date: '2026-12-28' }, error: 'Could not read "yesterday 20"', why: 'Not a date.' },
    { in: { offences: '2026-01-01', date: '2026-12-28' }, error: 'Could not read', why: 'The points are missing.' },
    { in: { offences: '2026-01-01 20 speeding', date: '2026-12-28' }, error: 'Could not read', why: 'Extra words are refused rather than guessed at.' },
    { in: { offences: '2027-01-01 20', date: '2026-12-28' }, error: 'after the date you are counting to', why: 'A future offence cannot count yet.' },
  ],
  'breath-alcohol-limits': [
    {
      in: { driver: 'adult', test: 'breath', reading: '260' },
      out: { 'What the reading means': 'Over the limit: infringement', Penalty: '$200 fee', 'Effect on your licence': '50 demerit points', 'Your limit': '250 mcg a litre of breath', 'Over by': '10 mcg' },
      why: 'Adults from 251 to 400 mcg get a $200 fee and 50 points. 260 - 250 = 10.',
    },
    { in: { driver: 'adult', test: 'breath', reading: '250' }, out: { 'What the reading means': 'Not over the legal limit', 'Over by': '0 mcg' }, why: 'The limit must be exceeded, and 250 equals it.' },
    {
      in: { driver: 'adult', test: 'blood', reading: '100' },
      out: { 'What the reading means': 'Criminal charge', Penalty: 'Up to 3 months in prison or a fine of up to $4,500', 'Your limit': '50 mg per 100 ml of blood', 'Over by': '50 mg' },
      why: 'Over 80 mg is a criminal charge. 100 - 50 = 50.',
    },
    { in: { driver: 'youth', test: 'breath', reading: '100' }, out: { 'What the reading means': 'Over the limit: infringement', 'Over by': '100 mcg' }, why: 'Under 20 the limit is zero, and below 150 mcg is an infringement.' },
    { in: { driver: 'youth', test: 'breath', reading: '150' }, out: { 'What the reading means': 'Criminal charge', Penalty: 'Up to 3 months in prison or a fine of up to $2,250' }, why: 'From 150 mcg an under-20 driver goes to court.' },
    { in: { driver: 'zero', test: 'breath', reading: '10' }, out: { 'What the reading means': 'Over the zero limit: court', Penalty: 'Decided by the court' }, why: 'Any alcohol is over an interlock limit.' },
  ],
  'stopping-distance': [
    {
      in: { speed: '100', surface: 'dry', reaction: '1.5' },
      out: { 'Total stopping distance': '98 m', 'Before you brake': '42 m', 'While braking': '56 m', 'Time to stop': '5.5 seconds', 'Extra distance for 10 km/h more': '16 m' },
      why: '27.78 m/s x 1.5 = 41.7. 771.6 / (2 x 0.7 x 9.81) = 56.2. At 110 km/h it is 113.8.',
    },
    {
      in: { speed: '50', surface: 'wet', reaction: '1' },
      out: { 'Total stopping distance': '36 m', 'Before you brake': '14 m', 'While braking': '22 m', 'Time to stop': '4.1 seconds' },
      why: '13.89 m + 192.9 / 8.829 = 21.8 m. 1 + 13.89 / 4.4145 = 4.15 s.',
    },
  ],
  'following-distance': [
    {
      in: { speed: '90', conditions: 'good', gap: '30' },
      out: { 'Gap to leave': '50 m', 'Your gap in time': '1.2 seconds', 'Is it enough?': 'No, 20 m short', 'Car lengths': 'About 11' },
      why: '90 km/h is 25 m/s. x 2 = 50 m. 30 / 25 = 1.2 s. 50 / 4.5 = 11.1.',
    },
    {
      in: { speed: '72', conditions: 'poor', gap: '100' },
      out: { 'Gap to leave': '80 m', 'Your gap in time': '5 seconds', 'Is it enough?': 'Yes' },
      why: '72 km/h is 20 m/s. x 4 = 80 m, and 100 m is 5 s.',
    },
  ],
  'overtaking-time': [
    {
      in: { km: '20', slow: '80', fast: '100' },
      out: { 'Time saved': '3 min 0 s', 'Trip time now': '15 min', 'Trip time going faster': '12 min', 'Extra crash energy': '56%', 'Saved per 10 km': '90 seconds' },
      why: '20/80 h = 15 min, 20/100 h = 12 min. 1.25 squared = 1.5625.',
    },
    {
      in: { km: '10', slow: '90', fast: '100' },
      out: { 'Time saved': '0 min 40 s', 'Trip time now': '7 min', 'Trip time going faster': '6 min', 'Extra crash energy': '23%' },
      why: '6 min 40 s less 6 min = 40 s. (10/9) squared = 1.2346.',
    },
    { in: { slow: '100', fast: '90' }, error: 'must be higher than your speed now', why: 'Going slower saves no time.' },
  ],
  'tyre-size': [
    {
      in: { width: '205', aspect: '55', rim: '16', width2: '225', aspect2: '45', rim2: '17' },
      out: { 'Change in diameter': '0.38%', 'True speed when it reads 100': '100.4 km/h', 'Current diameter': '631.9 mm', 'New diameter': '634.3 mm', 'Change in ride height': '1.2 mm' },
      why: '406.4 + 225.5 = 631.9. 431.8 + 202.5 = 634.3. Ratio 1.0038.',
    },
    {
      in: { width: '185', aspect: '65', rim: '14', width2: '175', aspect2: '65', rim2: '14' },
      out: { 'Change in diameter': '-2.18%', 'True speed when it reads 100': '97.8 km/h', 'Change in ride height': '-6.5 mm' },
      why: '355.6 + 240.5 = 596.1 against 355.6 + 227.5 = 583.1.',
    },
  ],
  'tyre-replacement': [
    {
      in: { fresh: '8', now: '5', done: '24000', week: '200', limit: '1.5', date: '2026-12-01' },
      out: { 'Replace by': 'Tuesday, 7 August 2029', 'Distance left': '28,000 km', 'Wear rate': '1.25 mm per 10,000 km', 'Total life of the set': '52,000 km' },
      why: '3 mm in 24,000 km. 3.5 mm left x 8,000 km = 28,000 km = 140 weeks = 980 days.',
    },
    { in: { fresh: '8', now: '1.5', done: '40000', date: '2026-12-01' }, out: { 'Replace by': 'Now', 'Distance left': '0 km' }, why: 'Already at the 1.5 mm limit.' },
    { in: { fresh: '8', now: '8', date: '2026-12-01' }, error: 'less than when the tyres were new', why: 'No wear yet, so no rate to work from.' },
  ],
  'wof-due': [
    {
      in: { first: '2020-02-14', passed: '2026-11-20', isNew: 'false', date: '2026-12-28' },
      out: { 'Next WoF due': 'Monday, 20 November 2028', 'This WoF lasts': '24 months', 'Time left': '693 days', 'The one after that': '24 months, to 20 November 2030' },
      why: 'Registered after 1 November 2019 and inspected after 1 November 2026, so two years. 28 December 2026 to 20 November 2028 is 693 days.',
    },
    {
      in: { first: '2015-06-01', passed: '2026-12-01', isNew: 'false', date: '2027-12-03' },
      out: { 'Next WoF due': 'Wednesday, 1 December 2027', 'This WoF lasts': '12 months', 'Time left': 'Expired 2 days ago', 'The one after that': '24 months, to 1 December 2029' },
      why: 'A 2015 car waits until 1 November 2027 for two-year WoFs, so this one is 12 months and the next is 24.',
    },
    {
      in: { first: '1998-06-01', passed: '2026-08-01', isNew: 'false', date: '2026-12-28' },
      out: { 'Next WoF due': 'Monday, 1 February 2027', 'This WoF lasts': '6 months', 'The one after that': '12 months, to 1 February 2028' },
      why: 'Registered before 2000 and inspected under the old rules, so 6 months, then yearly.',
    },
    {
      in: { first: '2005-06-01', passed: '2026-03-01', isNew: 'false', date: '2026-12-28' },
      out: { 'Next WoF due': 'Monday, 1 March 2027', 'This WoF lasts': '12 months', 'Time left': '63 days' },
      why: 'Registered from 2000 on, so 12 months under the old rules. 3 + 31 + 28 + 1 = 63 days.',
    },
    {
      in: { first: '2014-01-10', passed: '2028-03-01', isNew: 'false', date: '2028-03-01' },
      out: { 'This WoF lasts': '12 months' },
      why: 'The vehicle turned 14 in January 2028, so it is back to yearly.',
    },
    {
      in: { first: '2026-12-01', passed: '2026-12-01', isNew: 'true', date: '2026-12-28' },
      out: { 'Next WoF due': 'Sunday, 1 December 2030', 'This WoF lasts': '48 months' },
      why: 'New vehicles now get four years before the second WoF.',
    },
    {
      in: { first: '2025-05-01', passed: '2025-05-01', isNew: 'true', date: '2026-12-28' },
      out: { 'Next WoF due': 'Monday, 1 May 2028', 'This WoF lasts': '36 months' },
      why: 'Sold new before 1 November 2026, so the first WoF lasts three years and its date does not change.',
    },
    { in: { first: '2026-12-01', passed: '2026-11-01', date: '2026-12-28' }, error: 'on or after the date the vehicle was first registered', why: 'A vehicle cannot pass before it is registered.' },
    { in: { first: '2018-05-10', passed: '2026-11-20', isNew: 'true', date: '2026-12-28' }, error: 'untick the brand new box', why: 'An eight year old car is not getting its first WoF.' },
  ],
  'learner-licence-timeline': [
    {
      in: { born: '2010-06-15', learner: '2026-09-01', practice: 'false', has: 'false' },
      out: { 'Earliest full licence': 'Friday, 1 September 2028', 'Earliest restricted licence': 'Wednesday, 1 September 2027', 'Your age then': '18 years 2 months', 'Full licence practical test': 'No longer needed' },
      why: 'Six months would end on 1 March 2027, after the change, so 12 months applies, then 12 on restricted.',
    },
    {
      in: { born: '2010-06-15', learner: '2026-09-01', practice: 'true', has: 'false' },
      out: { 'Earliest full licence': 'Wednesday, 1 March 2028', 'Earliest restricted licence': 'Monday, 1 March 2027', 'Your age then': '17 years 8 months' },
      why: 'Logged practice brings the learner period back to 6 months, then 12 on restricted.',
    },
    {
      in: { born: '1990-01-01', learner: '2025-05-01', practice: 'false', has: 'false' },
      out: { 'Earliest full licence': 'Friday, 1 May 2026', 'Earliest restricted licence': 'Saturday, 1 November 2025', 'Your age then': '36 years 4 months', 'Full licence practical test': 'Needed' },
      why: 'Aged 35: 6 months then 6 months, all before the new rules.',
    },
    {
      in: { born: '2008-01-15', learner: '2025-06-01', practice: 'false', has: 'true', restricted: '2026-03-01' },
      out: { 'Earliest full licence': 'Monday, 1 March 2027', 'Restricted licence held from': 'Sunday, 1 March 2026', 'Your age then': '19 years 1 month' },
      why: '18 months would end in September 2027, but the new 12 month period ends on 1 March 2027.',
    },
    {
      in: { born: '2008-01-15', learner: '2025-05-01', practice: 'false', has: 'true', restricted: '2025-12-01' },
      out: { 'Earliest full licence': 'Monday, 25 January 2027' },
      why: '12 months is up on 1 December 2026, but the shorter period only applies from 25 January 2027.',
    },
    { in: { born: '2012-01-01', learner: '2027-06-01' }, error: 'at least 16', why: 'Born in 2012, so 16 on 1 January 2028.' },
    { in: { born: '2008-01-15', learner: '2026-01-01', has: 'true', restricted: '2026-03-01' }, error: 'at least 6 months after', why: 'Only two months after the learner licence.' },
  ],
  'towing-weight': [
    {
      in: { trailer: '1400', braked: 'true', brakedMax: '2000', unbrakedMax: '750', empty: '1700', load: '300', gvm: '2300', gcm: '4300', ball: '10', ballMax: '200' },
      out: { 'Within limits?': 'Yes, all checks pass', 'Weight you could add to the trailer': '600 kg', 'Weight on the towball': '140 kg', 'Loaded vehicle': '2,140 kg', 'Vehicle and trailer': '3,400 kg' },
      why: 'Trailer limits: rating 2,000, GCM 4,300 - 2,000 = 2,300, GVM spare 300 / 10% = 3,000, towball 200 / 10% = 2,000. 2,000 - 1,400 = 600.',
    },
    {
      in: { trailer: '800', braked: 'false', unbrakedMax: '750', empty: '1000', load: '100', gvm: '1500', gcm: '3000', ball: '10', ballMax: '100' },
      out: { 'Within limits?': 'No: unbraked tow rating, three quarters of vehicle weight', 'Weight you could add to the trailer': '0 kg', 'Weight on the towball': '80 kg', 'Loaded vehicle': '1,180 kg' },
      why: '800 is over both the 750 rating and 1,000 x 0.75 = 750.',
    },
    {
      in: { trailer: '1900', braked: 'true', ball: '1' },
      out: { 'Within limits?': 'Weights are fine, but too little is on the towball', 'Weight on the towball': '19 kg' },
      why: '19 kg on the ball of a 1.9 tonne trailer is far below the usual 10%, a main cause of sway.',
    },
  ],
  'rego-cost': [
    {
      in: { vehicle: 'petrol', cars: '1' },
      out: { '12 months at once': '$181.45', 'Extra cost of 3-month terms': '$25.95 a year', 'Extra cost of 6-month terms': '$8.67 a year', 'Extra for 3-month terms as a share': '14.3%', 'Average a week': '$3.49' },
      why: '51.85 x 4 = 207.40 and 95.06 x 2 = 190.12, against 181.45.',
    },
    {
      in: { vehicle: 'custom', three: '30', six: '55', twelve: '100', cars: '2' },
      out: { '12 months at once': '$200.00', 'Extra cost of 3-month terms': '$40.00 a year', 'Extra cost of 6-month terms': '$20.00 a year', 'Extra for 3-month terms as a share': '20%' },
      why: 'Per car 120, 110 and 100, doubled for two cars.',
    },
  ],
  'carpool-split': [
    {
      in: { km: '60', use: '8', price: '2.5', wear: '0', extras: '12', passengers: '2', driver: 'true', trips: '5' },
      out: { 'Each passenger pays': '$8.00', 'Trip cost': '$24.00', 'Driver ends up paying': '$8.00', 'Passenger cost a week': '$40.00', 'Saved a week by each passenger': '$80.00' },
      why: '4.8 L x 2.50 = 12 + 12 = 24, split three ways = 8. Alone it is 24, so 16 x 5 = 80 saved.',
    },
    {
      in: { km: '100', use: '10', price: '2', wear: '10', extras: '0', passengers: '3', driver: 'false', trips: '1' },
      out: { 'Each passenger pays': '$10.00', 'Trip cost': '$30.00', 'Driver ends up paying': '$0.00' },
      why: '20 fuel + 10 wear = 30 split by three passengers.',
    },
  ],
};
export default cases;
