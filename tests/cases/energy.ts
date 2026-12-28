import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'power-bill': [
    {
      in: { kwh: '500', days: '30', rate: '30', daily: '200', levy: '0.2', gst: 'false' },
      out: { 'Total bill': '$242.65', 'GST in the bill': '$31.65', 'All-in cost per unit': '48.5c/kWh', 'Cost a day': '$8.09' },
      why: '500 x 30c = 150, 30 x $2 = 60, levy 1, so 211 before GST. x 1.15 = 242.65, GST 31.65. 242.65 / 500 = 48.53c; / 30 = 8.09.',
    },
    {
      in: { kwh: '100', days: '10', rate: '30', daily: '160', levy: '0', gst: 'true' },
      out: { 'Total bill': '$46.00', 'GST in the bill': '$6.00', 'All-in cost per unit': '46.0c/kWh', 'Cost a day': '$4.60' },
      why: 'GST already included: 30 + 16 = 46, of which 3/23 = 6 is GST.',
    },
  ],
  'power-plan-comparison': [
    {
      in: { use: '10000', rateA: '30', dailyA: '200', rateB: '25', dailyB: '300', credit: '35' },
      out: { 'Better plan': 'Plan B, by $170 a year', 'Plan A first year': '$3,730', 'Plan B first year': '$3,560', 'Plan B later years': '$3,595', 'Crossover usage': '7,300 kWh a year' },
      why: 'A = 3,000 + 730. B = 2,500 + 1,095 = 3,595, less 35. Crossover: $365 of extra daily charge / 5c = 7,300 kWh.',
    },
    {
      in: { use: '1000', rateA: '30', dailyA: '200', rateB: '35', dailyB: '300', credit: '0' },
      out: { 'Better plan': 'Plan A, by $415 a year', 'Crossover usage': 'None' },
      why: 'A = 300 + 730 = 1,030. B = 350 + 1,095 = 1,445. B is dearer on both charges, so the lines never cross.',
    },
    {
      in: { use: '7000', rateA: '30', dailyA: '200', rateB: '30', dailyB: '200', credit: '0' },
      out: { 'Better plan': 'Same cost', 'Crossover usage': 'None' },
      why: 'Identical plans cost the same at every usage.',
    },
  ],
  'low-user-vs-standard': [
    {
      in: { use: '6000', area: 'most', lowRate: '35', lowDaily: '200', stdRate: '30', stdDaily: '300' },
      out: { 'Cheaper plan': 'Low user', 'Yearly difference': '$65', 'Break-even usage': '7,300 kWh a year', 'Low user cost': '$2,830', 'Standard cost': '$2,895', 'Official low user line': 'Under 8,000 kWh' },
      why: 'Low: 2,100 + 730 = 2,830. Standard: 1,800 + 1,095 = 2,895. Break-even 365 / 0.05 = 7,300.',
    },
    {
      in: { use: '10000', area: 'south', lowRate: '35', lowDaily: '200', stdRate: '30', stdDaily: '300' },
      out: { 'Cheaper plan': 'Standard user', 'Yearly difference': '$135', 'Official low user line': 'Over 9,000 kWh' },
      why: 'Low: 3,500 + 730 = 4,230. Standard: 3,000 + 1,095 = 4,095. Difference 135.',
    },
    { in: { lowRate: '25', stdRate: '30' }, error: 'higher unit rate', why: 'A low user plan with a lower unit rate has no break-even.' },
    { in: { lowDaily: '300', stdDaily: '300' }, error: 'lower daily charge', why: 'Equal daily charges mean the standard plan always wins, so the prices are probably wrong.' },
  ],
  'appliance-running-cost': [
    {
      in: { appliance: 'heater', hours: '3', days: '7', price: '40' },
      out: { 'Cost a week': '$20.16', 'Cost an hour': '$0.96', 'Cost a month': '$87.60', 'Cost a year': '$1,051.20', 'Energy a week': '50.4 kWh' },
      why: '2.4 kW x 21 h = 50.4 kWh x 40c = 20.16. A year is 7.2 kWh x 365 x 0.40 = 1,051.20; / 12 = 87.60.',
    },
    {
      in: { appliance: 'custom', watts: '500', hours: '2', days: '5', price: '30' },
      out: { 'Cost a week': '$1.50', 'Cost an hour': '$0.15', 'Cost a year': '$78.21' },
      why: '0.5 kW x 10 h = 5 kWh x 30c = 1.50. x 365/7 = 78.21.',
    },
  ],
  'heat-pump-size': [
    {
      in: { length: '7', width: '5', height: '2.4', insulation: 'average', climate: 'mild', glass: 'false' },
      out: { 'Suggested heating capacity': '4.5 kW', 'Estimated heat needed': '4.2 kW', 'Room volume': '84 m³', 'Floor area': '35 m²' },
      why: '84 m³ x 50 W = 4,200 W, rounded up to the next half kilowatt.',
    },
    {
      in: { length: '10', width: '10', height: '2.5', insulation: 'poor', climate: 'cold', glass: 'true' },
      out: { 'Suggested heating capacity': '27.5 kW', 'Estimated heat needed': '27.17 kW' },
      why: '250 x 70 = 17,500 W x 1.15 = 20,125 x 1.35 = 27,168.75 W.',
    },
  ],
  'heat-pump-running-cost': [
    {
      in: { output: '2', cop: '4', hours: '8', days: '100', price: '40' },
      out: { 'Cost for the season': '$160', 'Cost an hour': '$0.20', 'Cost a day': '$1.60', 'Power drawn': '0.5 kW', 'Same heat from plug-in heaters': '$640', 'Saved by the heat pump': '$480' },
      why: '2 / 4 = 0.5 kW, x 800 h = 400 kWh x 40c = 160. A plain heater needs 1,600 kWh = 640.',
    },
    {
      in: { output: '3', cop: '3', hours: '5', days: '200', price: '30' },
      out: { 'Cost for the season': '$300', 'Saved by the heat pump': '$600' },
      why: '1 kW x 1,000 h x 30c = 300, against 3,000 kWh = 900.',
    },
  ],
  'heating-comparison': [
    {
      in: { heat: '3000', price: '40', cop: '4', gas: '16', lpg: '124.2', pellets: '12', wood: '109.1' },
      out: { 'Cheapest heat': 'Heat pump', 'Heat pump': '10.0c/kWh', 'Plug-in electric': '40.0c/kWh', 'Natural gas': '20.0c/kWh', LPG: '25.0c/kWh', 'Pellet fire': '19.6c/kWh', 'Wood burner': '15.4c/kWh' },
      why: '40/4 = 10; 16/0.8 = 20; LPG 124.2 / 621 kWh = 20c / 0.8 = 25; pellets 12 / 61.2 kWh = 19.6c; wood 10c / 0.65 = 15.4.',
    },
    {
      in: { price: '40', cop: '4', wood: '0' },
      out: { 'Cheapest heat': 'Wood burner', 'Wood burner': '0.0c/kWh' },
      why: 'Free firewood beats every paid fuel.',
    },
  ],
  'firewood-value': [
    {
      in: { species: 'manuka', price: '120', volume: '1', dry: 'dry', efficiency: '65' },
      out: { 'Cost of useful heat': '9.9c/kWh', 'Heat into the room': '1,209 kWh', 'Price a cubic metre': '$120.00' },
      why: '1,860 x 0.65 = 1,209 kWh. 120 / 1,209 = 9.93c.',
    },
    {
      in: { species: 'custom', energy: '1000', price: '200', volume: '2', dry: 'green', efficiency: '50' },
      out: { 'Cost of useful heat': '28.6c/kWh', 'Heat into the room': '700 kWh', 'Price a cubic metre': '$100.00' },
      why: '2,000 kWh x 0.5 x 0.7 = 700 kWh. 200 / 700 = 28.57c.',
    },
  ],
  'firewood-needed': [
    {
      in: { hours: '6', days: '100', output: '5', efficiency: '60', species: 'pine', trailer: '1.5', price: '100' },
      out: { 'Firewood to order': '4.6 m³ thrown', 'Trailer loads': '4', 'Cost for the winter': '$458', 'Volume a week': '0.32 m³', 'Heat into the room': '3,000 kWh' },
      why: '3,000 / 0.6 = 5,000 kWh of wood / 1,091 = 4.583 m³. / 1.5 = 3.06, so 4 loads. 4.583 x 7/100 = 0.32.',
    },
    {
      in: { hours: '6', days: '100', output: '5', efficiency: '60', species: 'manuka', trailer: '3', price: '200' },
      out: { 'Firewood to order': '2.7 m³ thrown', 'Trailer loads': '1', 'Cost for the winter': '$538' },
      why: '5,000 / 1,860 = 2.688 m³, one 3 m³ load, x 200 = 537.63.',
    },
  ],
  'hot-water-cost': [
    {
      in: { people: '2', minutes: '5', flow: '10', other: '10', inlet: '14', loss: '2', efficiency: '100', price: '30' },
      out: { 'Hot water cost a year': '$667', Showers: '$331', 'Taps, dishes and laundry': '$117', 'Cylinder heat loss': '$219', 'Cost a week': '$12.80', 'Shower water a day': '100 litres' },
      why: '100 L x 26°C x 4.186/3600 = 3.023 kWh, 20 L x 46°C = 1.070, plus 2, so 6.093 kWh a day x 365 x 30c = 667.18.',
    },
    {
      in: { people: '1', minutes: '0', other: '0', loss: '3', efficiency: '300', price: '40' },
      out: { 'Hot water cost a year': '$146', Showers: '$0', 'Cylinder heat loss': '$146' },
      why: 'Only standing loss: 3 kWh x 365 / 3 x 40c = 146.',
    },
  ],
  'shower-cost': [
    {
      in: { minutes: '10', flow: '9', temp: '40', inlet: '14', price: '30', water: '0', week: '7' },
      out: { 'Cost of a shower': '$0.82', 'Each extra minute': '$0.08', 'Cost a year': '$297', 'Saved a year by one minute less': '$30', 'Water used': '90 litres', 'Energy used': '2.72 kWh' },
      why: '90 L x 26 x 4.186 / 3,600 = 2.721 kWh x 30c = 0.816. x 364 = 297.12.',
    },
    {
      in: { minutes: '5', flow: '10', temp: '38', inlet: '18', price: '40', water: '4', week: '14' },
      out: { 'Cost of a shower': '$0.67', 'Each extra minute': '$0.13', 'Cost a year': '$484', 'Water used': '50 litres' },
      why: '50 L x 20 = 1.1628 kWh x 40c = 0.4651, plus 50 L at $4 per 1,000 = 0.20, so 0.6651. x 728 = 484.20.',
    },
  ],
  'solar-panel-savings': [
    {
      in: { kw: '5', region: 'auckland', self: '50', price: '40', buyback: '10', cost: '10000', rise: '0' },
      out: { 'Payback time': '5.9 years', 'First-year saving': '$1,725', 'Generation in year one': '6,900 kWh', 'Exported in year one': '3,450 kWh', 'Gain after 25 years': '$30,634' },
      why: '6,900 kWh: 3,450 x 40c + 3,450 x 10c = 1,725. Shrinking 0.5% a year, a separate Python loop gives 5.87 years and a 30,634 gain.',
    },
    {
      in: { kw: '5', region: 'southland', self: '10', price: '20', buyback: '5', cost: '30000', rise: '0' },
      out: { 'Payback time': 'More than 25 years', 'Generation in year one': '5,900 kWh', 'Gain after 25 years': '-$20,966' },
      why: '590 x 20c + 5,310 x 5c = 383.50 a year, about 9,034 over 25 years, far short of 30,000.',
    },
    { in: { cost: '0' }, out: { 'Payback time': '0 years' }, why: 'A free system has nothing to pay back.' },
  ],
  'solar-battery': [
    {
      in: { size: '10', used: '80', peak: '40', charge: '9', efficiency: '90', cost: '14000', life: '15' },
      out: { 'Payback time': '16 years', 'Saving a year': '$876', 'Gain over its life': '-$860', 'Value of each stored kWh': '30c', 'Cost to break even': '$13,140' },
      why: '8 kWh x 365 = 2,920. Gap 40 - 9/0.9 = 30c, so 876 a year. 14,000 / 876 = 15.98. 876 x 15 = 13,140.',
    },
    {
      in: { size: '10', used: '100', peak: '20', charge: '30', efficiency: '100', cost: '5000', life: '10' },
      out: { 'Payback time': 'Never at these prices', 'Saving a year': '-$365', 'Cost to break even': '$0' },
      why: 'Each kWh loses 10c: 3,650 x -0.10 = -365.',
    },
  ],
  'solar-size': [
    {
      in: { use: '7000', share: '100', region: 'auckland', panel: '440', area: '2.1', spill: '100' },
      out: { 'System size': '5.28 kW', Panels: '12', 'Roof area': '25.2 m²', 'Expected generation': '7,286 kWh a year' },
      why: '7,000 / 1,380 = 5.072 kW / 0.44 = 11.5, so 12 panels = 5.28 kW, x 1,380 = 7,286.',
    },
    {
      in: { use: '10000', share: '50', region: 'nelson', panel: '400', area: '2', spill: '80' },
      out: { 'System size': '4.4 kW', Panels: '11', 'Roof area': '22 m²', 'Expected generation': '5,174 kWh a year' },
      why: '5,000 / (1,470 x 0.8) = 4.252 kW / 0.4 = 10.6, so 11 panels. 4.4 x 1,176 = 5,174.',
    },
  ],
  'off-peak-shift': [
    {
      in: { peak: '40', off: '20', washes: '4', dryer: '2', dishes: '5', km: '100' },
      out: { 'Saving a year': '$343.20', 'Saving a week': '$6.60', 'Power moved a week': '33 kWh', 'Cost at peak a year': '$686.40' },
      why: '2 + 8 + 5 + 18 = 33 kWh x 20c = 6.60 a week, x 52 = 343.20.',
    },
    {
      in: { peak: '42', off: '22', washes: '0', dryer: '0', dishes: '0', km: '200' },
      out: { 'Saving a year': '$374.40', 'Power moved a week': '36 kWh' },
      why: '200 km x 0.18 = 36 kWh x 20c x 52 = 374.40.',
    },
  ],
  'free-hour-power': [
    {
      in: { loads: 'cylinder,dryer,dishwasher,washer', minutes: '60', days: '6', fuse: '63', price: '40' },
      out: { 'Worth a year': '$861', 'Free power each time': '6.9 kWh', 'Worth each time': '$2.76', 'Total load': '6.9 kW', 'Main fuse check': '7.6 kW to spare' },
      why: '3 + 2.4 + 1 + 0.5 = 6.9 kW for an hour x 40c = 2.76, x 312 = 861.12. 63 A x 230 V = 14.49 kW.',
    },
    {
      in: { loads: 'cylinder,ev,dryer,oven,spa', minutes: '30', days: '7', fuse: '40', price: '25' },
      out: { 'Worth a year': '$419', 'Free power each time': '4.6 kWh', 'Total load': '16.8 kW', 'Main fuse check': 'Over by 7.6 kW: run less at once' },
      why: '16.8 kW against 40 x 230 = 9.2 kW. Capped: 9.2 x 0.5 h = 4.6 kWh x 25c x 364 = 418.60.',
    },
  ],
  'lpg-bottle': [
    {
      in: { kg: '9', appliance: 'bbq', hours: '1', price: '36' },
      out: { 'Running time': '11.2 hours', 'Days of use': '11 days', 'Cost an hour': '$3.22', 'Energy in the bottle': '124 kWh', 'Cost of the gas': '29c/kWh' },
      why: '9 x 13.8 = 124.2 kWh = 447.1 MJ / 40 = 11.18 h. 36 / 11.18 = 3.22; 36 / 124.2 = 28.99c.',
    },
    {
      in: { kg: '45', appliance: 'custom', rating: '100', hours: '2', price: '150' },
      out: { 'Running time': '22.4 hours', 'Days of use': '11 days', 'Cost an hour': '$6.71', 'Energy in the bottle': '621 kWh' },
      why: '621 kWh = 2,235.6 MJ / 100 = 22.36 h, at 2 h a day = 11 full days. 150 / 22.36 = 6.71.',
    },
  ],
  'heated-towel-rail': [
    {
      in: { watts: '80', rails: '1', hours: '6', timer: '105', price: '40' },
      out: { 'Cost on all the time': '$280.32 a year', 'Cost with a timer': '$70.08 a year', 'Saving a year': '$210.24', 'Timer pays off in': '6 months' },
      why: '0.08 x 24 x 365 = 700.8 kWh x 40c = 280.32; a quarter of that is 70.08. 105 / 17.52 a month = 5.99.',
    },
    { in: { hours: '24' }, out: { 'Saving a year': '$0.00', 'Timer pays off in': 'Never' }, why: 'A timer that never switches off saves nothing.' },
  ],
  'dryer-vs-line': [
    {
      in: { loads: '5', type: 'vented', line: '60', price: '40' },
      out: { 'Clothesline saves': '$249.60 a year', 'Dryer cost a load': '$1.60', 'Everything in the dryer': '$416.00 a year', 'Still spent on the dryer': '$166.40 a year', 'Loads on the line': '156 a year' },
      why: '4 kWh x 40c = 1.60 x 260 loads = 416. 60% of that is 249.60.',
    },
    {
      in: { loads: '4', type: 'heatpump', line: '0', price: '50' },
      out: { 'Clothesline saves': '$0.00 a year', 'Dryer cost a load': '$0.90', 'Everything in the dryer': '$187.20 a year' },
      why: '1.8 kWh x 50c = 0.90 x 208 loads = 187.20.',
    },
  ],
  'led-savings': [
    {
      in: { bulbs: '10', old: '50', led: '10', hours: '5', cost: '10', price: '40' },
      out: { 'Saving a year': '$292.00', 'Payback time': '4.1 months', 'Lighting cost now': '$365.00 a year', 'Lighting cost with LEDs': '$73.00 a year', 'LED lifetime': '8.2 years' },
      why: '500 W x 1,825 h = 912.5 kWh = 365; a fifth is 73. 100 / (292 / 12) = 4.11 months. 15,000 / 1,825 = 8.2.',
    },
    { in: { price: '0' }, out: { 'Saving a year': '$0.00', 'Payback time': 'Never with free power' }, why: 'Free power means no saving.' },
    { in: { old: '8', led: '8' }, error: 'less power than the old bulb', why: 'Equal watts give no saving, so the figures need checking.' },
  ],
  'underfloor-heating': [
    {
      in: { area: '5', density: '150', hours: '5', duty: '60', days: '100', price: '40' },
      out: { 'Cost for the season': '$90.00', 'Cost a day': '$0.90', 'Load when heating': '0.75 kW', 'Energy for the season': '225 kWh', 'Seasonal cost per square metre': '$18.00' },
      why: '0.75 kW x 5 h x 0.6 = 2.25 kWh a day x 40c = 0.90, x 100 = 90, / 5 m² = 18.',
    },
    {
      in: { area: '10', density: '100', hours: '10', duty: '50', days: '200', price: '30' },
      out: { 'Cost for the season': '$300.00', 'Cost a day': '$1.50', 'Energy for the season': '1,000 kWh' },
      why: '1 kW x 5 h effective x 200 days = 1,000 kWh x 30c = 300.',
    },
  ],
  'dehumidifier-cost': [
    {
      in: { area: '60', damp: 'damp', watts: '300', capacity: '16', hours: '8', price: '40' },
      out: { 'Suggested size': '15 litres a day', 'Running cost a month': '$28.80', 'Running cost a day': '$0.96', 'Water collected a day': '2.7 litres', 'Cost per litre': '$0.36' },
      why: '60 x 0.25 = 15. 2.4 kWh x 40c = 0.96, x 30 = 28.80. Half of 16 for a third of a day = 2.67 L; 0.96 / 2.67 = 0.36.',
    },
    {
      in: { area: '50', damp: 'wet', watts: '500', capacity: '20', hours: '24', price: '30' },
      out: { 'Suggested size': '18 litres a day', 'Running cost a month': '$108.00', 'Water collected a day': '10 litres' },
      why: '50 x 0.35 = 17.5, rounded up. 12 kWh x 30c x 30 = 108.',
    },
  ],
  'standby-power': [
    {
      in: { devices: 'tv,soundbar,console,router,microwave', extra: '0', hours: '20', price: '40' },
      out: { 'Standby cost a year': '$78.84', 'Standby load': '27 W', 'Energy a year': '197 kWh', 'Each watt costs': '$2.92 a year' },
      why: '1 + 4 + 11 + 9 + 2 = 27 W x 7,300 h = 197.1 kWh x 40c = 78.84.',
    },
    {
      in: { devices: '', extra: '10', hours: '24', price: '50' },
      out: { 'Standby cost a year': '$43.80', 'Standby load': '10 W', 'Each watt costs': '$4.38 a year' },
      why: '10 W x 8,760 h = 87.6 kWh x 50c = 43.80.',
    },
  ],
  'spa-pool-cost': [
    {
      in: { litres: '1000', water: '38', air: '13', insulation: 'average', open: '3.5', pump: '2', cop: 'electric', price: '40' },
      out: { 'Cost a month': '$131.40', 'Cost a year': '$1,577', 'Energy a day': '10.8 kWh', 'First heat-up from cold': '$11.16', 'Saved a year by 1°C cooler': '$46' },
      why: '13 W x 25 x 24 h = 7.8 kWh, + 0.5 h x 2 kW = 1, + 2 = 10.8. x 365 x 40c = 1,576.80. Fill: 1,000 L x 24 = 27.9 kWh. One degree is 0.312 kWh a day = 45.55.',
    },
    {
      in: { litres: '1000', water: '35', air: '15', insulation: 'good', open: '0', pump: '1', cop: 'heatpump', price: '40' },
      out: { 'Cost a month': '$23.85', 'Cost a year': '$286', 'Energy a day': '2 kWh', 'First heat-up from cold': '$2.44', 'Saved a year by 1°C cooler': '$7' },
      why: '8 W x 20 x 24 h = 3.84 kWh / 4 = 0.96, + 1 = 1.96 kWh a day x 365 x 40c = 286.16.',
    },
    { in: { water: '20', air: '25' }, error: 'no warmer than the air', why: 'Water cooler than the air needs no heating.' },
  ],
  'electric-blanket': [
    {
      in: { blanket: '100', blanketHours: '2', heater: '1500', heaterHours: '8', duty: '50', nights: '120', price: '40' },
      out: { 'Blanket a night': '$0.08', 'Heater a night': '$2.40', 'Difference over winter': '$278.40', 'Blanket over winter': '$9.60', 'Heater over winter': '$288.00', 'Blanket energy a night': '0.2 kWh' },
      why: '0.2 kWh x 40c = 0.08. 1.5 x 8 x 0.5 = 6 kWh = 2.40. Gap 2.32 x 120 = 278.40.',
    },
    {
      in: { blanket: '50', blanketHours: '8', heater: '1000', heaterHours: '4', duty: '100', nights: '100', price: '50' },
      out: { 'Blanket a night': '$0.20', 'Heater a night': '$2.00', 'Difference over winter': '$180.00' },
      why: '0.4 kWh x 50c = 0.20 against 4 kWh = 2.00, over 100 nights.',
    },
  ],
};
export default cases;
