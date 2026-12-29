import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'paint-calculator': [
    { in: { length: '5', width: '4', height: '2.5', doors: '1', windows: '2', ceiling: 'false', coats: '2', spread: '10', can: '4', price: '95' }, out: { 'Paint needed': '8.1 L', 'Cans to buy': '3 cans', 'Area to paint': '40.4 m²', 'Left over': '3.9 L', Cost: '$285.00' }, why: '18 x 2.5 = 45, less 1.6 and 3.0 = 40.4 m². x 2 / 10 = 8.08 L, 3 cans hold 12 L.' },
    { in: { length: '5', width: '4', height: '2.5', ceiling: 'true', spread: '10' }, out: { 'Paint needed': '12.1 L', 'Cans to buy': '4 cans', 'Area to paint': '60.4 m²' }, why: 'Adds a 20 m² ceiling: 60.4 x 2 / 10 = 12.08 L.' },
    { in: { doors: '20', windows: '40' }, error: 'bigger than the walls', why: '32 + 60 = 92 m² of openings in a 38.9 m² room.' },
  ],
  'wallpaper-rolls': [
    { in: { perimeter: '14', height: '2.4', rollWidth: '0.53', rollLength: '10.05', repeat: '0', trim: '10', price: '80' }, out: { 'Rolls to buy': '7 rolls', 'Drops needed': '27', 'Length of each drop': '2.50 m', 'Drops from each roll': '4', Cost: '$560.00' }, why: '14 / 0.53 = 26.4, so 27 drops. 10.05 / 2.5 gives 4 a roll, 27 / 4 = 6.75.' },
    { in: { perimeter: '14', height: '2.4', repeat: '64', trim: '10' }, out: { 'Rolls to buy': '9 rolls', 'Length of each drop': '2.56 m', 'Drops from each roll': '3' }, why: '250 cm rounds up to 4 x 64 = 256 cm. 10.05 / 2.56 gives 3 a roll, 27 / 3 = 9.' },
    { in: { height: '10', rollLength: '5' }, error: 'shorter than a single drop', why: 'A 10.1 m drop cannot come from a 5 m roll.' },
  ],
  'concrete-calculator': [
    { in: { shape: 'slab', length: '4', width: '3', thick: '100', waste: '10', bags: '108', bagPrice: '10', mixPrice: '350' }, out: { 'Concrete needed': '1.32 m³', '20 kg bags': '143', 'Cost in bags': '$1,430', 'Cost as ready-mix': '$462', Weight: '3.2 t' }, why: '4 x 3 x 0.1 x 1.1 = 1.32 m³. x 108 = 142.6 bags. 1.32 x 2.4 = 3.17 t.' },
    { in: { shape: 'holes', holes: '10', diameter: '300', depth: '600', post: '100', waste: '0' }, out: { 'Concrete needed': '0.36 m³', '20 kg bags': '40' }, why: 'pi x 0.15² - 0.01 = 0.060686 m². x 0.6 x 10 = 0.364 m³ x 108 = 39.3 bags.' },
    { in: { shape: 'holes', diameter: '100', post: '100' }, error: 'does not fit', why: 'A 100 mm square post does not fit a 100 mm round hole.' },
    { in: { shape: 'holes', diameter: '115', post: '100' }, error: 'does not fit', why: 'A 100 mm square post is 141 mm from corner to corner.' },
  ],
  'deck-calculator': [
    { in: { length: '5', width: '3', board: '140', gap: '4', spacing: '450', waste: '10', price: '12' }, out: { 'Decking to buy': '115.5 m', 'Rows of boards': '21', Joists: '13 at 3 m', 'Joist timber': '39.0 m', Screws: '601', 'Decking cost': '$1,386' }, why: '3004 / 144 = 20.9 so 21 rows x 5 m x 1.1 = 115.5. 5000 / 450 = 11.1 so 12 + 1 joists. 21 x 13 x 2 x 1.1 = 600.6.' },
    { in: { length: '4.5', width: '1.436', board: '140', gap: '4', spacing: '450', waste: '0' }, out: { 'Decking to buy': '45.0 m', 'Rows of boards': '10', Screws: '220' }, why: 'Ten 140 mm boards and nine 4 mm gaps are exactly 1,436 mm. 11 joists x 10 x 2 = 220.' },
  ],
  'fence-calculator': [
    { in: { length: '20', height: '1.8', spacing: '2.4', rails: '3', paling: '150', gap: '0', hole: '0.04', cost: '180' }, out: { Posts: '10', Rails: '60.0 m', Palings: '134', Concrete: '0.40 m³', 'Building consent': 'Usually not needed', Cost: '$3,600' }, why: '20 / 2.4 = 8.3, so 9 bays and 10 posts. 20,000 / 150 = 133.3 palings.' },
    { in: { length: '24', height: '3', spacing: '2.4', paling: '150', gap: '-30' }, out: { Posts: '11', Palings: '200', 'Building consent': 'Needed, over 2.5 m' }, why: '10 bays exactly plus one. 24,000 / 120 = 200. 3 m is over 2.5 m.' },
  ],
  'flooring-calculator': [
    { in: { length: '5', width: '4', extra: '0', waste: '10', pack: '2.2', price: '110', doors: '1' }, out: { 'Packs to buy': '10 packs', 'Floor area': '20.0 m²', 'Area bought': '22.0 m²', Edging: '17.2 m', 'Flooring cost': '$1,100.00', 'Cost per square metre of floor': '$55.00' }, why: '20 x 1.1 = 22 m², exactly 10 packs. 18 - 0.8 = 17.2 m.' },
    { in: { length: '3', width: '2', extra: '1', waste: '0', pack: '2', price: '50', doors: '0' }, out: { 'Packs to buy': '4 packs', Edging: '10 m', 'Flooring cost': '$200.00', 'Cost per square metre of floor': '$28.57' }, why: '7 m² / 2 = 3.5, so 4 packs. 200 / 7 = 28.57.' },
  ],
  'tile-calculator': [
    { in: { length: '3', width: '2', tileL: '600', tileW: '300', tileT: '9', joint: '3', waste: '10', adhesive: '4', bag: '20' }, out: { Tiles: '37', Area: '6.00 m²', 'Tiles to buy by area': '6.66 m²', Adhesive: '2 bags', Grout: '1.4 kg' }, why: '6.6 / (0.603 x 0.303) = 36.1. Grout 0.005 x 9 x 3 x 1.6 = 0.216 kg a m² x 6.6 = 1.43.' },
    { in: { length: '1', width: '1', tileL: '100', tileW: '100', tileT: '8', joint: '2', waste: '0', adhesive: '4', bag: '20' }, out: { Tiles: '97', Adhesive: '1 bag', Grout: '0.5 kg' }, why: '1 / 0.102² = 96.1. Grout 0.02 x 8 x 2 x 1.6 = 0.512.' },
  ],
  'carpet-calculator': [
    { in: { length: '5', width: '3.4', roll: '3.66', trim: '0.1', price: '150', fit: '25' }, out: { 'Carpet needed': '5.10 broadloom m', 'Run the carpet': 'Along the length', 'Widths side by side': '1', 'Carpet area bought': '18.7 m²', Offcuts: '9%', 'Total cost': '$1,190' }, why: 'One 3.66 m width covers 3.4 m: 5.1 m. The other way takes 2 x 3.5 = 7 m. 765 + 17 x 25 = 1,190.' },
    { in: { length: '3', width: '5', roll: '3.66', trim: '0.1', price: '150', fit: '25' }, out: { 'Carpet needed': '5.10 broadloom m', 'Run the carpet': 'Across the width', 'Total cost': '$1,140' }, why: 'Along the length needs 2 x 3.1 = 6.2 m. Across is one strip of 5.1 m. 765 + 375.' },
  ],
  'gib-calculator': [
    { in: { length: '4', width: '3', height: '2.4', openings: '4', ceiling: 'true', sheet: 's2400', waste: '10', screws: '32', compound: '0.5' }, out: { Sheets: '16', 'Area to line': '41.6 m²', Screws: '512', Compound: '20.8 kg', 'Joint tape, about': '58 m' }, why: '33.6 - 4 + 12 = 41.6. x 1.1 / 2.88 = 15.9. 16 x (2.4 + 1.2) = 57.6 m.' },
    { in: { length: '4', width: '3', height: '2.4', openings: '4', ceiling: 'false', sheet: 's3000', waste: '10', screws: '32' }, out: { Sheets: '10', 'Area to line': '29.6 m²', Screws: '320' }, why: '29.6 x 1.1 / 3.6 = 9.04, rounded up to 10.' },
    { in: { openings: '200' }, error: 'bigger than the walls', why: 'The walls are only 33.6 m².' },
  ],
  'insulation-calculator': [
    { in: { goal: 'roof', area: '100', framing: '10', r: '3.6', layers: '2', pack: '8', price: '90' }, out: { 'Packs to buy': '23 packs', 'Total R-value': 'R7.2', 'Against your target': 'Meets R6.6', Cost: '$2,070', 'Heat loss at 15 °C difference': '208 W' }, why: '100 x 0.9 x 2 / 8 = 22.5. 3.6 x 2 = 7.2. 1500 / 7.2 = 208 W.' },
    { in: { goal: 'wall', area: '50', framing: '20', r: '1.8', layers: '1', pack: '8' }, out: { 'Packs to buy': '5 packs', 'Against your target': 'Below R2.0', 'Heat loss at 15 °C difference': '417 W' }, why: '50 x 0.8 / 8 = 5. 1.8 is under 2.0. 750 / 1.8 = 416.7 W.' },
    { in: { goal: 'own', target: '2.9', r: '2.9', layers: '1' }, out: { 'Against your target': 'Meets R2.9' }, why: 'Equal to the target counts as meeting it.' },
    { in: { goal: 'own', target: '6.9', r: '2.3', layers: '3' }, out: { 'Total R-value': 'R6.9', 'Against your target': 'Meets R6.9' }, why: '2.3 x 3 = 6.9 exactly.' },
  ],
  'roof-area': [
    { in: { length: '12', span: '8', type: 'gable', pitch: '15', cover: '762', waste: '5' }, out: { 'Roof area': '99.4 m²', Rise: '1.07 m', 'Length of each slope': '4.14 m', Sheets: '32 at 4.14 m', 'Roofing to order': '139.1 m', 'Pitch as a ratio': '1 in 3.7' }, why: '4 / cos 15° = 4.141 m. x 24 = 99.4. 4 x tan 15° = 1.07. 12 / 0.762 = 15.7, so 16 a side. 32 x 4.141 x 1.05 = 139.1.' },
    { in: { length: '10', span: '6', type: 'skillion', pitch: '45', cover: '762' }, out: { 'Roof area': '84.9 m²', Rise: '6.00 m', Sheets: '14 at 8.49 m', 'Pitch as a ratio': '1 in 1.0' }, why: '6 x √2 = 8.485 m x 10 = 84.9. At 45° rise equals run. 13.1 sheets rounds to 14.' },
  ],
  'rainwater-tank': [
    { in: { roof: '120', rain: '1200', catch: '80', people: '3', use: '180', tank: '25000' }, out: { 'Collected in a year': '115,200 L', 'Average a day': '316 L', 'Over the year': 'Short by 81,900 L', 'A full tank lasts': '46 days', 'Rain needed to fill the tank': '260 mm' }, why: '120 x 1200 x 0.8 = 115,200. Use is 540 x 365 = 197,100. 25,000 / 540 = 46.3 days. 25,000 / 96 = 260 mm.' },
    { in: { people: '0' }, out: { 'Over the year': 'Covers your use', 'A full tank lasts': 'No daily use entered' }, why: 'With nobody using water any rain is enough.' },
  ],
  'stair-calculator': [
    { in: { rise: '2700', type: 'main', going: '280' }, out: { Risers: '15', 'Height of each riser': '180.0 mm', Treads: '14', 'Length of the flight': '3.92 m', Pitch: '32.7° (limit 37°)', 'Riser and tread check': 'Within the limits' }, why: '2700 / 190 = 14.2, so 15 risers of 180 mm. 14 x 280 = 3,920 mm. atan(180 / 280) = 32.7°.' },
    { in: { rise: '2200', type: 'service', going: '200' }, out: { Risers: '10', 'Height of each riser': '220.0 mm', Pitch: '47.7° (limit 47°)', 'Riser and tread check': 'Tread too small, needs 220 mm' }, why: '2200 / 220 = 10. atan(1.1) = 47.7°, and 200 mm is under 220 mm.' },
  ],
  'retaining-wall': [
    { in: { length: '10', height: '1.2', spacing: '1.2', embed: '100', board: '200', hole: '400', load: 'false', rural: 'false' }, out: { 'Building consent': 'Usually not needed', Posts: '10 at 2.4 m', Boards: '60.0 m', Concrete: '1.51 m³', 'Drainage metal': '3.60 m³' }, why: '10 / 1.2 = 8.3, so 9 + 1 posts. 6 boards high x 10 m. 10 x 1.2 x pi x 0.04 = 1.508. 10 x 1.2 x 0.3 = 3.6.' },
    { in: { height: '1.2', load: 'true', rural: 'false' }, out: { 'Building consent': 'Needed: talk to your council' }, why: 'The 1.5 m exemption does not allow any extra load.' },
    { in: { height: '2.5', load: 'false', rural: 'true', distance: '5' }, out: { 'Building consent': 'Usually not needed' }, why: 'Rural, engineer involved, under 3 m, and 5 m away is more than its 2.5 m height.' },
    { in: { height: '2.5', rural: 'true', distance: '2' }, out: { 'Building consent': 'Needed: talk to your council' }, why: '2 m from the boundary is less than the 2.5 m height.' },
    { in: { height: '3.5', rural: 'true', distance: '20' }, out: { 'Building consent': 'Needed: talk to your council' }, why: 'Over the 3 m rural limit.' },
  ],
  'gravel-calculator': [
    { in: { length: '6', width: '3', depth: '75', material: 'gravel', compact: '15', trailer: '0.75', payload: '0.5', price: '90' }, out: { 'Volume to order': '1.55 m³', Weight: '2.6 t', 'Trailer loads': '6', 'Loads limited by': 'Weight', 'Material cost': '$140' }, why: '1.35 x 1.15 = 1.5525 m³ x 1.7 = 2.64 t. By weight 5.3 loads, by space 2.1.' },
    { in: { length: '10', width: '2', depth: '100', material: 'bark', compact: '0', trailer: '0.75', payload: '0.5' }, out: { 'Volume to order': '2.00 m³', Weight: '0.7 t', 'Trailer loads': '3', 'Loads limited by': 'Space', 'Material cost': '$180' }, why: '2 / 0.75 = 2.7 loads by space, 0.7 / 0.5 = 1.4 by weight.' },
  ],
  'paver-calculator': [
    { in: { length: '5', width: '4', paverL: '400', paverW: '400', joint: '3', waste: '5', base: '100', sand: '25', price: '12' }, out: { Pavers: '130', Area: '20.0 m²', Basecourse: '2.40 m³', 'Bedding sand': '0.55 m³', 'Paver cost': '$1,560' }, why: '21 / 0.403² = 129.3. 20 x 0.1 x 1.2 = 2.4. 20 x 0.025 x 1.1 = 0.55.' },
    { in: { length: '1', width: '1', paverL: '200', paverW: '100', joint: '0', waste: '0' }, out: { Pavers: '50', Basecourse: '0.12 m³' }, why: '1 / 0.02 = 50 pavers.' },
  ],
  'brick-calculator': [
    { in: { length: '6', height: '1.2', openings: '0', brickL: '230', brickH: '76', brickW: '70', joint: '10', skins: 'one', waste: '5', bag: '0.012' }, out: { Bricks: '367', 'Bricks per square metre': '48.4', 'Wall area': '7.20 m²', Mortar: '0.081 m³', 'Mortar bags': '7' }, why: '1 / (0.24 x 0.086) = 48.45. x 7.2 x 1.05 = 366.3. Bricks fill 84.7%, so 7.2 x 0.07 x 0.1531 x 1.05 = 0.0810 m³ / 0.012 = 6.75.' },
    { in: { length: '6', height: '1.2', skins: 'two', waste: '5' }, out: { Bricks: '733', 'Bricks per square metre': '96.9', Mortar: '0.162 m³', 'Mortar bags': '14' }, why: 'Double: 732.6 bricks and 0.162 m³, 13.5 bags.' },
    { in: { openings: '10' }, error: 'bigger than the wall', why: 'The wall is only 7.2 m².' },
  ],
  'timber-sizes': [
    { in: { size: 't100x50', length: '2.4', gauge: 'g10', wood: 'soft' }, out: { 'Actual size': '90 x 45 mm', 'Smaller than the name by': '10 x 5 mm', 'Volume of this length': '0.0097 m³', 'Screw diameter': '4.8 mm', 'Pilot hole': '3.4 mm', 'Clearance hole in the top piece': '5.3 mm' }, why: '4 by 2 is sold as 90 x 45. 10 gauge is 4.83 mm in published tables, x 0.7 = 3.38. 0.09 x 0.045 x 2.4 = 0.00972.' },
    { in: { size: 't100x40', gauge: 'g8', wood: 'hard' }, out: { 'Actual size': '90 x 32 mm', 'Screw diameter': '4.2 mm', 'Pilot hole': '3.5 mm' }, why: '8 gauge is 4.17 mm in published tables, x 0.85 = 3.54.' },
  ],
  'timber-lineal': [
    { in: { from: 'm2', amount: '20', width: '140', thick: '19', waste: '10', price: '6.5' }, out: { 'Lineal metres to buy': '157.1 m', Cost: '$1,021.43', 'Area covered': '20.00 m²', 'Timber volume': '0.418 m³', 'Same price by area': '$46.43 a m²', 'Same price by volume': '$2,444 a m³' }, why: '20 / 0.14 = 142.86 x 1.1 = 157.14 m. x 6.5 = 1,021.43. 6.5 / 0.14 = 46.43. 6.5 / 0.00266 = 2,443.6.' },
    { in: { from: 'm3', amount: '1', width: '90', thick: '45', waste: '0', price: '5' }, out: { 'Lineal metres to buy': '246.9 m', Cost: '$1,234.57', 'Area covered': '22.22 m²' }, why: '1 / (0.09 x 0.045) = 246.91 m. x 0.09 = 22.22 m².' },
    { in: { from: 'lm', amount: '100', width: '100', thick: '50', waste: '0', price: '2' }, out: { 'Lineal metres to buy': '100.0 m', Cost: '$200.00', 'Area covered': '10.00 m²', 'Timber volume': '0.500 m³' }, why: '100 x 0.1 = 10 m², x 0.05 = 0.5 m³.' },
  ],
  'curtain-calculator': [
    { in: { track: '200', drop: '220', fullness: '2', fabric: '140', hems: '30', repeat: '0', price: '45' }, out: { 'Fabric to buy': '7.50 m', 'Fabric widths': '3', 'Cut length of each width': '250 cm', 'Actual fullness': '2.1 times', 'Fabric cost': '$337.50' }, why: '400 / 140 = 2.9, so 3 widths of 2.5 m. 420 / 200 = 2.1.' },
    { in: { track: '200', drop: '220', fullness: '2', fabric: '140', hems: '30', repeat: '64', price: '45' }, out: { 'Fabric to buy': '7.68 m', 'Cut length of each width': '256 cm', 'Fabric cost': '$345.60' }, why: '250 rounds up to 4 x 64 = 256 cm, x 3 = 7.68 m.' },
  ],
  'skip-bin': [
    { in: { volume: '5', type: 'general', limit: '4', p3: '300', p45: '380', p6: '460', p9: '620' }, out: { 'Cheapest choice': '1 bin of 6 m³', Cost: '$460', 'Weight of your waste': '1.3 t', 'Space left': '1.0 m³', 'Cost per cubic metre of waste': '$92' }, why: '2 x 300 = 600, 2 x 380 = 760, 1 x 460, 1 x 620. 5 x 0.25 = 1.25 t.' },
    { in: { volume: '6', type: 'heavy', limit: '4', p3: '300', p45: '380', p6: '460', p9: '620' }, out: { 'Cheapest choice': '3 bins of 3 m³', Cost: '$900', 'Weight of your waste': '8.4 t', 'Space left': '3.0 m³' }, why: '6 x 1.4 = 8.4 t needs 3 bins at 4 t each whatever the size, so the smallest is cheapest.' },
  ],
  'trailer-load': [
    { in: { length: '2.4', width: '1.2', fill: '100', material: 'topsoil', tare: '250', limit: '750' }, out: { 'Loaded trailer': '624 kg', Verdict: 'Within your limit', 'Weight of the load': '374 kg', Volume: '0.29 m³', 'Fill no deeper than': '133 mm', 'Share of your limit': '83%' }, why: '2.88 m² x 0.1 m x 1,300 = 374.4 kg. 500 / 3.744 kg a mm = 133.5 mm.' },
    { in: { length: '2.4', width: '1.2', fill: '300', material: 'topsoil', tare: '250', limit: '750' }, out: { 'Loaded trailer': '1,373 kg', Verdict: 'Overloaded by 623 kg' }, why: '1,123.2 + 250 = 1,373.2 kg.' },
    { in: { tare: '800', limit: '750' }, error: 'already weighs as much', why: 'An 800 kg trailer cannot be under a 750 kg limit.' },
  ],
  'building-cost': [
    { in: { area: '100', type: 'own', rate: '3000', site: '20', fees: '40000', contingency: '10' }, out: { 'Likely total': '$440,000', Range: 'One rate used', House: '$300,000', 'Site works': '$60,000', 'Contingency in dollars': '$40,000', 'All-in cost per square metre': '$4,400' }, why: '300,000 + 60,000 + 40,000 = 400,000, plus 10%.' },
    { in: { area: '150', type: 'group', site: '30', fees: '40000', contingency: '10' }, out: { 'Likely total': '$773,300', Range: '$687,500 to $859,100', House: '$510,000' }, why: '150 x 3,400 = 510,000 x 1.3 + 40,000 = 703,000 x 1.1. The ends use 3,000 and 3,800.' },
  ],
  'renovation-budget': [
    { in: { items: 'Kitchen, 25000\nElectrician, 4500\nPlumber, 5000\nFlooring, 6000\nPainting, 3500', gst: 'incl', contingency: '15', funds: '50000' }, out: { 'Full budget': '$50,600.00', 'Costs listed': '$44,000.00', 'GST added': '$0.00', 'Contingency in dollars': '$6,600.00', 'Still to find': '$600.00' }, why: '44,000 x 1.15 = 50,600, which is 600 over 50,000.' },
    { in: { items: 'Bathroom $20,000\nStage 2: 500', gst: 'excl', contingency: '0', funds: '30000' }, out: { 'Full budget': '$23,575.00', 'GST added': '$3,075.00', 'Left over': '$6,425.00' }, why: '20,500 x 0.15 = 3,075. 30,000 - 23,575 = 6,425.' },
    { in: { items: 'Kitchen' }, error: 'Check this line', why: 'The line has no amount.' },
    { in: { items: 'Kitchen, 0' }, error: 'at least one cost above zero', why: 'Nothing to budget for.' },
    { in: { items: 'Kitchen, 25 000\nPlumber $5,000\nBedroom 2, 500', gst: 'incl', contingency: '0', funds: '0' }, out: { 'Costs listed': '$30,500.00' }, why: 'A space or a comma can mark thousands, and "Bedroom 2" is a name: 25,000 + 5,000 + 500.' },
    { in: { items: 'Kitchen, 25,00' }, error: 'Check this line', why: '25,00 is not an amount anyone would write on purpose here.' },
  ],
  'building-consent-check': [
    { in: { area: '20', distance: '1.5', use: 'shed', height: 'yes', build: 'lbp' }, out: { 'Building consent': 'Likely not needed, confirm the full conditions', 'Rule used': 'Detached building, over 10 and up to 30 m²', 'Closest it can be': '1 m', 'Room before the size limit': '10 m²', 'Conditions not met': '0' }, why: 'Between 10 and 30 m², supervised by a licensed practitioner and more than 1 m away.' },
    { in: { area: '10', distance: '0', use: 'shed', height: 'yes', build: 'none' }, out: { 'Building consent': 'Likely not needed, confirm the full conditions', 'Rule used': 'Small building, up to 10 m²', 'Closest it can be': 'Up to the boundary' }, why: 'Since October 2025 there is no set distance for buildings up to 10 m².' },
    { in: { area: '35', distance: '0.5', use: 'shed', height: 'unsure', build: 'none' }, out: { 'Building consent': 'Likely needed as described', 'Conditions not met': '4', 'Room before the size limit': '0 m²' }, why: 'Height not confirmed, over 30 m², under 1 m away, and no accepted way of building.' },
    { in: { area: '65', distance: '2', use: 'home', height: 'yes', build: 'lbp' }, out: { 'Building consent': 'Likely not needed, confirm the full conditions', 'Rule used': 'Granny flat, up to 70 m²', 'Room before the size limit': '5 m²' }, why: 'Under 70 m², exactly 2 m away and built by licensed professionals.' },
    { in: { area: '65', distance: '1.5', use: 'home', height: 'yes', build: 'kit' }, out: { 'Building consent': 'Likely needed as described', 'Conditions not met': '2' }, why: '1.5 m is under 2 m, and licensed professionals must do the work.' },
  ],
};
export default cases;
