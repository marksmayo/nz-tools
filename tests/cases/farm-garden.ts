import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'stock-units': [
    { in: { ewes: '1000', hoggets: '200', dairy: '0', beef: '100', young: '0', older: '0', hinds: '0' }, out: { 'Total stock units': '1,690 SU', 'Largest class': 'Breeding ewes (59%)', 'Animals counted': '1,300' }, why: '1000 x 1 + 200 x 0.7 + 100 x 5.5 = 1000 + 140 + 550 = 1690; 1000 / 1690 = 59.2%.' },
    { in: { ewes: '100', hoggets: '0', dairy: '100', beef: '0', young: '0', older: '0', hinds: '0', own: 'true', dairySu: '6.5' }, out: { 'Total stock units': '750 SU', 'Largest class': 'Dairy cows (87%)' }, why: 'Jersey ratio: 100 x 6.5 = 650, plus 100 ewes = 750; 650 / 750 = 86.7%.' },
    { in: { ewes: '0', hoggets: '0', dairy: '0', beef: '0', young: '0', older: '0', hinds: '0' }, error: 'at least one animal', why: 'No animals gives nothing to convert.' },
  ],
  'stocking-rate': [
    { in: { area: '100', effective: '80', head: '240', su: '8', weight: '500', target: '2.8' }, out: { 'Stocking rate': '3 head/ha', 'Stock units per hectare': '24 SU/ha', 'Liveweight per hectare': '1,500 kg/ha', 'Effective area': '80 ha', 'To reach your target': '16 fewer' }, why: '80 effective ha; 240 / 80 = 3; x 8 = 24 SU; x 500 = 1500 kg; target 2.8 x 80 = 224, 16 fewer.' },
    { in: { area: '100', effective: '80', head: '240', target: '3' }, out: { 'To reach your target': 'You are on target' }, why: '3 x 80 = 240, the current herd.' },
    { in: { area: '100', effective: '80', head: '240', target: '3.5' }, out: { 'To reach your target': 'Room for 40 more' }, why: '3.5 x 80 = 280, 40 above 240.' },
  ],
  'pasture-cover': [
    { in: { area: '50', cover: '2300', floor: '1800', growth: '20', demand: '2000' }, out: { 'Days of feed': '25 days', 'Feed on hand': '25,000 kg DM', 'Daily change in cover': '-20 kg DM/ha', 'Growth needed to hold cover': '40 kg DM/ha a day' }, why: 'Demand 2000 / 50 = 40, less growth 20 = 20 a day; 500 spare / 20 = 25 days; 500 x 50 = 25,000.' },
    { in: { area: '50', cover: '2300', floor: '1800', growth: '50', demand: '2000' }, out: { 'Days of feed': 'Growth is meeting demand', 'Daily change in cover': '10 kg DM/ha' }, why: 'Growth 50 beats demand of 40, so cover rises by 10 a day.' },
    { in: { cover: '1500', floor: '1800' }, error: 'must be higher', why: 'Cover is already under the limit chosen.' },
  ],
  'grazing-rotation': [
    { in: { paddocks: '21', days: '2', area: '3', leafDays: '10', leaves: '2.5' }, out: { 'Rotation length': '42 days', 'Rest between grazings': '40 days', 'Rest needed': '25 days', 'Leaves grown in that rest': '4', 'Paddocks needed': '14', 'Area grazed per day': '1.5 ha' }, why: '21 x 2 = 42, rest 20 x 2 = 40; need 10 x 2.5 = 25; 25 / 2 = 12.5 up to 13, plus the one being grazed = 14.' },
    { in: { paddocks: '11', days: '1', area: '2', leafDays: '10', leaves: '3' }, out: { 'Rest between grazings': '10 days', 'Rest needed': '30 days', 'Paddocks needed': '31' }, why: 'Rest 10 x 1 = 10 against 3 x 10 = 30; 30 resting plus 1 grazed = 31.' },
  ],
  'feed-demand': [
    { in: { cows: '100', cowKg: '16', cattle: '0', sheep: '500', sheepKg: '1.2', supply: '1700', waste: '20', days: '40' }, out: { 'Feed needed per day': '2,200 kg DM', 'Feed needed for the period': '88 t DM', 'Daily shortfall': '500 kg DM', 'Supplement to have on hand': '25 t DM' }, why: '1600 + 600 = 2200; x 40 = 88 t; gap 500 x 40 = 20 t, / 0.8 = 25 t.' },
    { in: { cows: '0', cattle: '10', cattleKg: '8', sheep: '0', supply: '500' }, out: { 'Feed needed per day': '80 kg DM', 'Daily shortfall': '0 kg DM', 'Supplement to have on hand': '0 t DM' }, why: '10 x 8 = 80, well inside 500 available.' },
    { in: { cows: '0', cattle: '0', sheep: '0' }, error: 'at least one animal', why: 'No animals means no demand.' },
  ],
  'milk-solids-income': [
    { in: { cows: '500', solids: '400', price: '10', costs: '6', interest: '300000' }, out: { 'Milk income': '$2,000,000', 'Milk solids': '200,000 kgMS', 'Surplus before tax': '$500,000', 'Break-even milk price': '$7.50 per kgMS', 'Effect of a 10 cent change': '$20,000' }, why: '200,000 kg x 10 = 2m; less 1.2m and 0.3m = 0.5m; 6 + 300,000 / 200,000 = 7.50.' },
    { in: { cows: '100', solids: '300', price: '5', costs: '6', interest: '0' }, out: { 'Milk income': '$150,000', 'Surplus before tax': '-$30,000', 'Break-even milk price': '$6.00 per kgMS' }, why: '30,000 x 5 = 150,000; margin of -1 x 30,000 = -30,000.' },
  ],
  'lamb-schedule': [
    { in: { head: '100', live: '40', yieldPct: '45', schedule: '10', pelt: '1', costs: '5', store: '4' }, out: { 'Net value per head': '$176.00', 'Carcass weight': '18 kg', 'Net value of the mob': '$17,600', 'Break-even store price': '$4.40 per kg', 'Better option': 'Works, by $16.00 a head' }, why: '40 x 0.45 = 18 kg x 10 = 180 + 1 - 5 = 176; 176 / 40 = 4.40; store 160.' },
    { in: { head: '10', live: '600', yieldPct: '50', schedule: '8', pelt: '0', costs: '60', store: '4' }, out: { 'Net value per head': '$2,340.00', 'Better option': 'Store, by $60.00 a head' }, why: '300 kg x 8 = 2400 - 60 = 2340; store 600 x 4 = 2400.' },
  ],
  'gestation-calculator': [
    { in: { species: 'ewe', start: '2027-04-01', weeks: '2' }, out: { 'First due date': 'Thursday, 26 August 2027', 'Last due date': 'Thursday, 9 September 2027', 'Gestation length used': '147 days', 'Start watching from': 'Saturday, 21 August 2027' }, why: '147 days is 21 weeks, so the same weekday: 1 April (Thursday) + 147 = 26 August. Two weeks on is 9 September; 3.5% of 147 is 5 days earlier.' },
    { in: { species: 'cow', start: '2027-10-01', weeks: '0', own: 'true', days: '280' }, out: { 'First due date': 'Friday, 7 July 2028', 'Last due date': 'Friday, 7 July 2028', 'Gestation length used': '280 days' }, why: '1 October 2027 is a Friday. 92 days to 1 January, then 188 more in leap year 2028 is day 189, 7 July.' },
  ],
  'fertiliser-rate': [
    { in: { area: '10', nutrient: 'n', rate: '46', n: '46', price: '900' }, out: { 'Product rate': '100 kg/ha', 'Total product': '1 t', Cost: '$900', 'Cost per kg of nutrient': '$1.96' }, why: '46 kg N at 46% is 100 kg/ha, 1 t on 10 ha; 900 / 460 kg N = 1.957.' },
    { in: { area: '5', nutrient: 'p', rate: '20', n: '18', p: '20', price: '1500' }, out: { 'Product rate': '100 kg/ha', 'Total product': '0.5 t', Cost: '$750', 'Cost per kg of nutrient': '$7.50' }, why: '20 / 20% = 100 kg/ha; 500 kg at 1500 = 750; 1500 / 200 = 7.50.' },
    { in: { nutrient: 'k', k: '0' }, error: 'has no potassium', why: 'A product with no potassium can never supply it.' },
    { in: { n: '60', p: '50' }, error: 'more than 100', why: '60 + 50 = 110% is impossible.' },
  ],
  'nitrogen-cap': [
    { in: { area: '100', urea: '30', other: '10', otherN: '20', highest: '180' }, out: { 'Average N applied': '158 kg N/ha', Result: 'Within the 190 kg cap', 'Share of cap used': '83%', 'Nitrogen left': '3,200 kg N', 'Same amount as urea': '7 t' }, why: '30 t x 460 = 13,800 + 2,000 = 15,800 / 100 = 158; 19,000 - 15,800 = 3,200; / 460 = 6.96.' },
    { in: { area: '100', urea: '50', other: '0', highest: '230' }, out: { 'Average N applied': '230 kg N/ha', Result: 'Over the cap on average', 'Nitrogen over the cap': '4,000 kg N' }, why: '50 x 460 = 23,000; 23,000 - 19,000 = 4,000 over.' },
    { in: { area: '100', urea: '10', other: '0', highest: '200' }, out: { 'Average N applied': '46 kg N/ha', Result: 'Over the cap on some pasture' }, why: 'Average 46 is fine but one hectare at 200 is above 190.' },
  ],
  'electric-fence': [
    { in: { length: '300', closed: 'false', strainers: '4', spacing: '10', wires: '2', coil: '500', extra: '5', joules: '1' }, out: { Wire: '630 m', 'Coils to buy': '2', 'Intermediate posts': '27', 'Post insulators': '54', 'Strain insulators': '12', 'Energiser size': '0.3 J or more' }, why: '3 sections of 100 m need 9 posts each = 27; 300 x 2 x 1.05 = 630 m; 27 x 2 = 54; 3 x 2 ends x 2 wires = 12.' },
    { in: { length: '400', closed: 'true', strainers: '4', spacing: '12', wires: '1', coil: '650', extra: '0', joules: '2' }, out: { Wire: '400 m', 'Coils to buy': '1', 'Intermediate posts': '32', 'Strain insulators': '8', 'Energiser size': '0.8 J or more' }, why: 'Loop of 4 sides of 100 m: 100 / 12 rounds up to 9 gaps, 8 posts a side = 32.' },
    { in: { closed: 'true', strainers: '2' }, error: 'at least 3', why: 'Two posts cannot enclose anything.' },
  ],
  'silage-bales': [
    { in: { kind: 'baleage', baleageDm: '40', weight: '500', bales: '80', price: '80', waste: '20', head: '64', ration: '5' }, out: { 'Dry matter per bale': '200 kg DM', 'Total dry matter': '16 t DM', 'Days of feed': '40', 'Bales per day': '2', 'Cost per kg DM eaten': '$0.50', 'Bales for 100 days': '200' }, why: '500 x 0.4 = 200, eaten 160; 64 x 5 = 320 a day = 2 bales; 80 / 2 = 40 days; 80 / 160 = 0.50.' },
    { in: { kind: 'hay', hayDm: '85', weight: '20', bales: '100', price: '17', waste: '0', head: '10', ration: '8.5' }, out: { 'Dry matter per bale': '17 kg DM', 'Total dry matter': '1.7 t DM', 'Days of feed': '20', 'Cost per kg DM eaten': '$1.00' }, why: '20 x 0.85 = 17; 85 kg a day is 5 bales; 100 / 5 = 20 days.' },
  ],
  'trough-water': [
    { in: { cows: '100', cowL: '70', cattle: '0', sheep: '500', sheepL: '4', hours: '10', backup: '3', loss: '10' }, out: { 'Water needed per day': '10,000 L', 'Drunk by stock': '9,000 L', 'Flow needed': '16.7 L a minute', 'Backup tank': '30,000 L', 'Water per year': '3,650 m³' }, why: '7000 + 2000 = 9000 / 0.9 = 10,000; / 600 minutes = 16.67; x 3 = 30,000.' },
    { in: { cows: '0', cattle: '20', cattleL: '45', sheep: '0', hours: '6', backup: '1', loss: '0' }, out: { 'Water needed per day': '900 L', 'Flow needed': '2.5 L a minute' }, why: '20 x 45 = 900 L over 360 minutes = 2.5.' },
    { in: { cows: '0', cattle: '0', sheep: '0' }, error: 'at least one animal', why: 'No stock drink nothing.' },
  ],
  'shelterbelt-trees': [
    { in: { length: '100', rows: '3', spacing: '2', rowGap: '2.5', offset: 'true', edge: '1.5', spare: '10', price: '5', height: '8' }, out: { 'Trees to buy': '168', 'Planting positions': '152', Cost: '$840', 'Width between fences': '8 m', 'Land used': '0.08 ha', 'Shelter reaches about': '80 m' }, why: 'Rows of 51, 50 and 51 = 152; +10% = 167.2, so 168; x 5 = 840; 2 x 2.5 + 3 = 8 m wide.' },
    { in: { length: '30', rows: '2', spacing: '3', offset: 'false', spare: '0' }, out: { 'Planting positions': '22', 'Trees to buy': '22' }, why: '30 / 3 = 10 gaps, 11 trees a row, two rows = 22.' },
  ],
  'land-area-converter': [
    { in: { amount: '10', unit: 'acre' }, out: { Hectares: '4.0469', 'Square metres': '40,468.5642', 'Side of a square that size': '201.2 m' }, why: '10 x 4046.8564224 = 40,468.564224 m2; square root 201.17.' },
    { in: { amount: '2', unit: 'ha' }, out: { Acres: '4.9421', 'Square metres': '20,000' }, why: '20,000 / 4046.8564224 = 4.94211.' },
    { in: { amount: '40', unit: 'perch' }, out: { Hectares: '0.1012', Acres: '0.25' }, why: '160 perches to the acre, so 40 perches is a quarter acre, 1011.7 m2.' },
  ],
  'rainfall-volume': [
    { in: { rain: '25', area: '2', unit: 'ha', runoff: '20' }, out: { 'Water fallen': '500,000 L', 'Cubic metres': '500 m³', 'Soaks in': '400,000 L', 'Runs off': '100,000 L', 'Same as 25,000 L tanks': '20' }, why: '25 L/m2 x 20,000 m2 = 500,000 L; 20% runs off; / 25,000 = 20.' },
    { in: { rain: '10', area: '150', unit: 'm2', runoff: '100' }, out: { 'Water fallen': '1,500 L', 'Soaks in': '0 L' }, why: '10 x 150 = 1500 L, all of it running off a roof.' },
  ],
  'tractor-spray': [
    { in: { flow: '1.5', spacing: '50', speed: '9', rate: '2', tank: '400', area: '5' }, out: { 'Spray applied': '200 L/ha', 'Product per full tank': '4 L', 'Area per tank': '2 ha', 'Total product': '10 L', 'Total spray mix': '1,000 L', 'Tanks to mix': '3', 'Time to drive 100 m': '40 seconds' }, why: '600 x 1.5 / (9 x 0.5) = 200; 400 / 200 = 2 ha x 2 L = 4 L; 1000 / 400 = 2.5, 3 tanks; 100 m at 2.5 m/s = 40 s.' },
    { in: { flow: '1', spacing: '100', speed: '6', rate: '5', tank: '100', area: '1' }, out: { 'Spray applied': '100 L/ha', 'Product per full tank': '5 L', 'Tanks to mix': '1' }, why: '600 / (6 x 1) = 100 L/ha.' },
    { in: { flow: '0.1', spacing: '100', speed: '10', rate: '10' }, error: 'whole spray volume', why: '60 / 10 = 6 L/ha cannot hold 10 L/ha of product.' },
  ],
  'seed-rate': [
    { in: { area: '5', grass: '18', clover: '4', herb: '2', germination: '80', base: '90', price: '10', bag: '25' }, out: { 'Seed to buy': '135 kg', 'Sowing rate': '27 kg/ha', Bags: '6', 'Seed cost': '$1,350', 'Drill check over 100 m²': '270 g' }, why: '24 x 90 / 80 = 27; x 5 = 135; / 25 = 5.4, 6 bags; 27 kg over 10,000 m2 is 270 g per 100.' },
    { in: { area: '2', grass: '20', clover: '0', herb: '0', germination: '90', base: '90', price: '15', bag: '20' }, out: { 'Seed to buy': '40 kg', Bags: '2', 'Seed cost': '$600' }, why: '20 x 2 = 40 kg, exactly 2 bags, x 15 = 600.' },
    { in: { grass: '0', clover: '0', herb: '0' }, error: 'at least one type', why: 'No seed to add up.' },
  ],
  'vegetable-planting': [
    { in: { date: '2027-06-15', zone: 'temperate' }, out: { 'Crops to start outside': '3 in June', 'Plant now': 'Broad beans, Garlic, Onions', 'Start under cover': 'Nothing in this list', 'New next month': 'Peas' }, why: 'Read from the calendar: June in the temperate zone has broad beans, garlic and onions; July adds peas.' },
    { in: { date: '2027-10-23', zone: 'cool' }, out: { 'Start under cover': 'Tomatoes', 'New next month': 'Beans, Courgettes, Pumpkin, Sweetcorn, Tomatoes' }, why: 'Frost-tender crops wait until November in the cool zone, with tomatoes under cover in October.' },
  ],
  'frost-dates': [
    { in: { last: '2027-10-15', first: '2028-05-01', crop: 'tomato', safety: '0' }, out: { 'Sow under cover': 'Friday, 20 August 2027', 'Plant outside from': 'Friday, 29 October 2027', 'First harvest about': 'Monday, 17 January 2028', 'Latest planting date': 'Friday, 11 February 2028', 'Frost-free days': '199' }, why: '15 Oct less 56 days = 20 Aug; plus 14 = 29 Oct; plus 80 = 17 Jan; 1 May less 80 = 11 Feb 2028 (leap year). 78 days to 1 Jan plus 121 = 199.' },
    { in: { last: '2027-11-20', first: '2028-03-01', crop: 'pumpkin', safety: '7' }, out: { 'Plant outside from': 'Saturday, 11 December 2027', 'First harvest about': 'Thursday, 30 March 2028', 'Latest planting date': 'Season is too short outdoors' }, why: '20 Nov + 14 + 7 = 11 Dec; plus 110 days = 30 March, after the 1 March frost.' },
    { in: { last: '2027-10-15', first: '2027-05-01' }, error: 'must come after', why: 'The frosts are in the wrong order.' },
    { in: { last: '2027-10-15', first: '2028-12-01' }, error: 'within a year', why: 'More than 365 days apart.' },
  ],
  'compost-ratio': [
    { in: { green: '20', greenCn: '15', greenWater: '80', brown: '4', brownCn: '60', brownWater: '0', target: '30' }, out: { 'Your mix': '24 to 1', 'What to do': 'Add more browns', 'Browns for your target': '8 kg', 'Moisture of the mix': '67%' }, why: 'Dry 4 and 4: 8 / (4/15 + 4/60) = 24. For 30: 4 x (2 - 1) / (1 - 0.5) = 8 kg. Water 16 / 24 = 67%.' },
    { in: { green: '20', greenCn: '15', greenWater: '80', brown: '8', brownCn: '60', brownWater: '0', target: '30' }, out: { 'Your mix': '30 to 1', 'What to do': 'Good balance' }, why: 'Dry 4 and 8: 12 / (4/15 + 8/60) = 12 / 0.4 = 30.' },
    { in: { green: '10', greenCn: '40', greenWater: '0', brown: '10', brownCn: '40', brownWater: '0', target: '30' }, out: { 'Your mix': '40 to 1', 'What to do': 'Add more greens', 'Browns for your target': '0 kg' }, why: 'Both at 40 to 1 mix to 40, already above 30, so no browns are needed.' },
    { in: { greenCn: '15', brownCn: '25', target: '30' }, error: 'not rich enough', why: 'Mixing 15 and 25 can never reach 30.' },
    { in: { green: '20', greenCn: '15', greenWater: '80', brown: '2', brownCn: '60', brownWater: '0', target: '20' }, out: { 'Your mix': '20 to 1', 'What to do': 'Good balance' }, why: 'Dry 4 and 2: 6 / (4/15 + 2/60) = 6 / 0.3 = 20, right on the target.' },
  ],
  'raised-bed': [
    { in: { beds: '1', length: '2', width: '1', depth: '30', settle: '0', bag: '40', bagPrice: '10', bulkPrice: '100', delivery: '60' }, out: { 'Soil needed': '600 L', 'Cubic metres': '0.6 m³', Bags: '15', 'Cost in bags': '$150.00', 'Cost in bulk': '$120.00', 'Cheaper option': 'Bulk delivery' }, why: '2 x 1 x 0.3 = 0.6 m3; 600 / 40 = 15 bags; 0.6 x 100 + 60 = 120.' },
    { in: { beds: '2', length: '1', width: '0.5', depth: '20', settle: '10', bag: '40', bagPrice: '8', bulkPrice: '90', delivery: '50' }, out: { 'Soil needed': '220 L', Bags: '6', 'Cost in bags': '$48.00', 'Cost in bulk': '$69.80', 'Cheaper option': 'Bags' }, why: '2 x 0.1 m3 x 1.1 = 220 L; 5.5 rounds to 6 bags; 0.22 x 90 + 50 = 69.80.' },
  ],
  'plant-spacing': [
    { in: { length: '6', width: '2', spacing: '50', edge: '25', pattern: 'square' }, out: { 'Plants needed': '48', Rows: '4', 'Plants in the first row': '12', 'Bed area': '12 m²', 'Plants per square metre': '4' }, why: '5.5 / 0.5 + 1 = 12 along, 1.5 / 0.5 + 1 = 4 rows.' },
    { in: { length: '6', width: '2', spacing: '50', edge: '25', pattern: 'triangle' }, out: { 'Plants needed': '46', Rows: '4', 'Plants in the first row': '12' }, why: '1.5 / 0.433 = 3.46, so 4 rows of 12, 11, 12, 11 = 46.' },
    { in: { length: '1', width: '1', edge: '60' }, error: 'no room', why: 'Two 60 cm edges are wider than the 1 m bed.' },
    { in: { length: '5', width: '1', edge: '60' }, error: 'no room', why: 'The length has room but the 1 m width does not.' },
  ],
  'lawn-seed': [
    { in: { area: '100', job: 'fresh', freshRate: '35', pack: '1', price: '20', feed: '30' }, out: { 'Seed needed': '3.5 kg', 'Seed packs': '4', 'Seed cost': '$80.00', Fertiliser: '3 kg', 'Seed for each half': '1.75 kg' }, why: '100 x 35 g = 3.5 kg, 4 packs x 20 = 80; 100 x 30 g = 3 kg.' },
    { in: { area: '200', job: 'over', overRate: '15', pack: '3', price: '45', feed: '0' }, out: { 'Seed needed': '3 kg', 'Seed packs': '1', 'Seed cost': '$45.00', Fertiliser: '0 kg' }, why: '200 x 15 g = 3 kg, exactly one pack.' },
  ],
  'chicken-coop': [
    { in: { hens: '4', eggs: '5', feed: '100', feedPrice: '2', other: '108', setup: '600', years: '5', shop: '10', space: '0.5' }, out: { 'Cost per dozen': '$6.00', 'Cost per egg': '$0.50', 'Eggs per year': '1,040', 'Yearly cost': '$520', 'Compared with the shop': '$4.00 a dozen cheaper', 'Coop floor': '2 m²' }, why: 'Feed 4 x 0.1 x 365 x 2 = 292 + 108 + 600 / 5 = 520; / 1040 eggs = 0.50; x 12 = 6.00.' },
    { in: { hens: '2', eggs: '3', feed: '100', feedPrice: '2', other: '50', setup: '600', years: '3', shop: '10', space: '0.4' }, out: { 'Cost per dozen': '$15.23', 'Eggs per year': '312', 'Yearly cost': '$396', 'Compared with the shop': '$5.23 a dozen dearer' }, why: '2 x 36.5 kg x 2 = 146 + 50 + 200 = 396; / 312 x 12 = 15.23.' },
  ],
};
export default cases;
