import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'cups-to-grams': [
    { in: { ingredient: 'flour', amount: '2', unit: 'cup' }, out: { Weight: '250 g', 'NZ cups': '2', 'NZ tablespoons': '33.3' }, why: '2 x 125 g = 250 g; 500 ml / 15 = 33.3 tablespoons.' },
    { in: { ingredient: 'sugar', amount: '110', unit: 'g' }, out: { 'NZ cups': '0.5', 'Nearest quarter cup': '1/2', Weight: '110 g' }, why: '110 g is half of a 220 g cup.' },
    { in: { ingredient: 'milk', amount: '50', unit: 'tsp' }, out: { Weight: '255 g', 'Nearest quarter cup': '1' }, why: '50 teaspoons x 5 ml = 250 ml, one cup of milk at 255 g.' },
  ],
  'tablespoon-converter': [
    { in: { amount: '2', spoon: 'au' }, out: { 'Use this many NZ measures': '2 tbsp + 2 tsp', Volume: '40 ml', 'NZ tablespoons': '2.67', Teaspoons: '8' }, why: '2 x 20 = 40 ml = 2 x 15 + 10 ml, and 10 ml is 2 teaspoons.' },
    { in: { amount: '4', spoon: 'us' }, out: { 'Use this many NZ measures': '3 tbsp + 2.75 tsp', Volume: '59.1 ml' }, why: '4 x 14.787 = 59.15 ml; less 45 ml leaves 14.15 ml = 2.83 tsp, nearest quarter 2.75.' },
  ],
  'us-cup-converter': [
    { in: { amount: '2', unit: 'cup' }, out: { Metric: '473 ml', 'NZ cups (250 ml)': '1.89', 'NZ tablespoons (15 ml)': '31.5' }, why: '2 x 236.588 = 473.18 ml; / 250 = 1.89; / 15 = 31.5.' },
    { in: { amount: '2', unit: 'stick' }, out: { Metric: '227 g', Kilograms: '0.227 kg' }, why: 'Two sticks are half a US pound: 453.592 / 2 = 226.8 g.' },
  ],
  'oven-temperature': [
    { in: { from: 'f', temp: '350' }, out: { 'Conventional bake': '175°C', 'Fan bake': '155°C', Fahrenheit: '350°F', 'Nearest gas mark': '4', Called: 'Moderate oven' }, why: '(350 - 32) x 5/9 = 176.7, nearest 5 is 175; gas 4 is 180.' },
    { in: { from: 'gas', temp: '0.25' }, out: { 'Conventional bake': '110°C', 'Nearest gas mark': '1/4', Called: 'Slow oven' }, why: 'Gas 1/4 is 110°C in cookbook tables.' },
    { in: { from: 'gas', temp: '0.5' }, out: { 'Conventional bake': '120°C' }, why: 'Gas 1/2 is 120°C in cookbook tables.' },
    { in: { from: 'gas', temp: '3' }, out: { 'Conventional bake': '160°C', Called: 'Moderately slow oven' }, why: 'Gas 3 is 160°C in cookbook tables.' },
    { in: { from: 'fan', temp: '200' }, out: { 'Conventional bake': '220°C', Fahrenheit: '430°F', Called: 'Hot oven', 'Nearest gas mark': '7' }, why: 'Fan 200 + 20 = 220°C; 220 x 1.8 + 32 = 428, nearest 5 is 430.' },
    { in: { from: 'c', temp: '240' }, out: { 'Fan bake': '220°C', Called: 'Very hot oven', 'Nearest gas mark': '9' }, why: '240 - 20 = 220, and gas 9 is 240°C.' },
    { in: { from: 'gas', temp: '3.5' }, error: 'Gas marks are', why: 'There is no gas mark 3.5 in the table.' },
    { in: { from: 'c', temp: '30' }, error: 'outside the range', why: '30°C is below any oven setting.' },
    { in: { from: 'c', temp: '350' }, error: 'outside the range', why: '350°C is a Fahrenheit figure entered as Celsius.' },
  ],
  'recipe-scaler': [
    { in: { ingredients: '500 g beef mince\n1 1/2 cups stock\n\nPepper to taste', serves: '4', want: '10' }, out: { 'Multiply by': '2.5', 'First amount becomes': '1,250 g beef mince', 'Ingredients scaled': '2' }, why: '10 / 4 = 2.5 and 500 x 2.5 = 1,250. Pepper has no amount.' },
    { in: { ingredients: '1½ cups milk', serves: '2', want: '4' }, out: { 'First amount becomes': '3 cups milk' }, why: '1.5 x 2 = 3.' },
    { in: { ingredients: '1/2 tsp salt', serves: '4', want: '2' }, out: { 'Multiply by': '0.5', 'First amount becomes': '0.25 tsp salt' }, why: 'Half of a half is a quarter.' },
    { in: { ingredients: '2 400 g cans tomatoes', serves: '4', want: '8' }, out: { 'First amount becomes': '4 x 400 g cans tomatoes' }, why: 'Two cans become four; the 400 g can size stays.' },
    { in: { ingredients: '1/0 cup oil' }, error: 'cannot be 0', why: 'A fraction over zero has no value.' },
    { in: { ingredients: 'Salt' }, error: 'No amounts found', why: 'There is no number to scale.' },
    { in: { ingredients: '.5 cup oil', serves: '2', want: '4' }, out: { 'First amount becomes': '1 cup oil' }, why: '0.5 x 2 = 1, with no 0 before the point.' },
    { in: { ingredients: '2-3 carrots', serves: '2', want: '4' }, out: { 'First amount becomes': '4-6 carrots' }, why: 'Both ends of a range are doubled.' },
    { in: { ingredients: '1-1/2 cups flour', serves: '2', want: '4' }, out: { 'First amount becomes': '3 cups flour' }, why: 'Some recipes write one and a half this way: 1.5 x 2 = 3.' },
    { in: { ingredients: '123456789 g flour' }, error: 'too big to scale', why: 'A barcode or a slip of the keyboard, not an amount.' },
  ],
  'cake-tin': [
    { in: { fromShape: 'round', fromSize: '20', toShape: 'square', toSize: '20', eggs: '3' }, out: { 'Multiply the recipe by': '1.27', 'Eggs to use': '3.8', 'Depth if you do not scale': '79% of the recipe depth', Verdict: 'Scale up, your tin is bigger' }, why: '400 / (pi x 100 = 314.16) = 1.273; 3 x 1.273 = 3.8; 1 / 1.273 = 78.5%.' },
    { in: { fromShape: 'rect', fromSize: '20', fromLength: '30', toShape: 'round', toSize: '20' }, out: { 'Multiply the recipe by': '0.52', Verdict: 'Scale down, your tin is smaller' }, why: '314.16 / 600 = 0.524.' },
    { in: { fromShape: 'square', fromSize: '20', toShape: 'rect', toSize: '20', toLength: '21' }, out: { 'Multiply the recipe by': '1.05', Verdict: 'Close enough to use the recipe as is' }, why: '420 / 400 = 1.05, within 10%.' },
  ],
  'pavlova-calculator': [
    { in: { mode: 'people', people: '10', sugar: '55' }, out: { 'Caster sugar': '275 g', 'Egg whites': '5', Cornflour: '2 1/2 tsp', 'White vinegar': '1 1/4 tsp', 'Cream to whip': '375 ml', 'Serves about': '10 people' }, why: '10 / 2 = 5 whites; 5 x 55 = 275; 5 / 2 = 2.5; 5 / 4 = 1.25; 5 x 75 = 375.' },
    { in: { mode: 'whites', whites: '1', sugar: '50' }, out: { 'Caster sugar': '50 g', Cornflour: '1/2 tsp', 'White vinegar': '1/4 tsp', 'Serves about': '2 people' }, why: 'One white at 50 g, with half and a quarter teaspoon.' },
    { in: { mode: 'whites', whites: '12' }, out: { 'Caster sugar': '660 g', Cornflour: '6 tsp' }, why: '12 x 55 = 660 and 12 / 2 = 6.' },
  ],
  'roast-lamb': [
    { in: { kg: '2', doneness: 'medium', serve: '18:30' }, out: { 'Roasting time': '2 h 5 min', 'Put it in the oven at': '4:10 pm', 'Take it out at': '6:15 pm' }, why: '4 lots of 500 g x 25 + 25 = 125 min; 18:30 less 15 min rest is 18:15, less 2:05 is 16:10.' },
    { in: { kg: '1.5', doneness: 'rare', serve: '12:00' }, out: { 'Roasting time': '1 h 20 min', 'Put it in the oven at': '10:25 am', 'Oven, conventional bake': '180°C' }, why: '3 x 20 + 20 = 80 min; 12:00 - 0:15 - 1:20 = 10:25.' },
  ],
  'christmas-ham': [
    { in: { people: '12', leftovers: '6', cut: 'bone', portion: '200', serve: '13:00' }, out: { 'Ham to buy': '5.5 kg', 'Glaze to make': '330 ml', 'Oven time at 160°C': '1 h 50 min', 'Put it in at': '10:50 am', 'Glaze it at': '12:00 pm', 'Meat needed': '3.6 kg' }, why: '18 x 200 = 3,600 g / 0.7 = 5,143 g, up to 5.5 kg; x 60 = 330 ml; x 20 = 110 min; out at 12:40.' },
    { in: { people: '2', leftovers: '0', cut: 'boneless', portion: '200' }, out: { 'Ham to buy': '0.5 kg', 'Oven time at 160°C': '1 h', 'Meat needed': '400 g' }, why: '400 / 0.95 = 421 g, up to 500 g; 10 min is lifted to the 60 min minimum.' },
    { in: { people: '100', leftovers: '0', cut: 'bone', portion: '200' }, out: { 'Ham to buy': '3 hams of 10 kg each', 'Glaze to make': '1,800 ml', 'Oven time at 160°C': '3 h 20 min' }, why: '20,000 / 0.7 = 28,571 g, more than two 10 kg hams. A third each is 9.52, up to 10 kg. 30 x 60 = 1,800 ml and 10 x 20 = 200 min.' },
    { in: { people: '25', leftovers: '0', cut: 'bone', portion: '210' }, out: { 'Ham to buy': '7.5 kg' }, why: '5,250 / 0.7 is exactly 7,500 g, so there is nothing to round up.' },
  ],
  'roast-chicken': [
    { in: { size: '16', style: 'plain', serve: '18:00' }, out: { 'Roasting time': '1 h 24 min', 'Put it in the oven at': '4:21 pm', 'Check it at': '5:35 pm' }, why: '1.6 kg = 3.2 lots x 20 + 20 = 84 min; out at 17:45, in at 16:21.' },
    { in: { size: '15', style: 'flat', serve: '19:00' }, out: { 'Roasting time': '49 min', 'Put it in the oven at': '5:56 pm' }, why: '3 x 13 + 10 = 49 min; 18:45 less 49 min = 17:56.' },
  ],
  'turkey-calculator': [
    { in: { people: '10', each: '500', state: 'frozen', date: '2026-12-25', serve: '13:00' }, out: { 'Turkey to buy': '5 kg', 'Move to the fridge on': 'Monday, 21 December 2026', 'Fridge thawing time': '3 days', 'Roasting time': '3 h 20 min', 'Put it in the oven at': '9:10 am' }, why: '5 kg / 2 = 2.5, up to 3 days, plus 1 spare: 4 days before Friday 25 December. 5 x 40 = 200 min; 13:00 - 0:30 - 3:20 = 9:10.' },
    { in: { people: '20', each: '500', state: 'fresh', date: '2026-12-25', serve: '13:00' }, out: { 'Turkey to buy': '2 turkeys of 5 kg each', 'Roasting time': '3 h 20 min', 'Put it in the oven at': '9:10 am' }, why: '20 x 0.5 = 10 kg, over 8 kg, so two birds of 5 kg. 5 x 40 = 200 min; 12:30 - 3:20 = 9:10.' },
    { in: { people: '40', each: '500', state: 'frozen', date: '2026-12-25', serve: '13:00' }, out: { 'Turkey to buy': '3 turkeys of 7 kg each', 'Move to the fridge on': 'Sunday, 20 December 2026', 'Fridge thawing time': '4 days', 'Roasting time': '4 h 40 min', 'Put it in the oven at': '7:50 am' }, why: '20 kg needs 3 birds of up to 8 kg: 6.67, up to 7 kg each. 7 / 2 = 3.5, up to 4 days, plus 1 spare. 7 x 40 = 280 min before 12:30.' },
    { in: { people: '1', each: '500', state: 'fresh' }, out: { 'Turkey to buy': '3 kg', 'Roasting time': '2 h' }, why: 'Half a kilogram is not a whole turkey, so the smallest usual size of 3 kg is used: 3 x 40 = 120 min.' },
    { in: { people: '16', each: '500', state: 'fresh', serve: '05:00' }, out: { 'Turkey to buy': '8 kg', 'Put it in the oven at': '11:10 pm (day before)' }, why: '8 x 40 = 320 min and 30 min rest before 5:00 am is 11:10 pm the night before.' },
  ],
  'hangi-planner': [
    { in: { people: '50', meat: '400', stones: '1.5', heat: '3', cook: '3', serve: '13:00' }, out: { 'Meat to buy': '20 kg', 'Total food': '47.75 kg', 'Stones or irons': '72 kg', 'Light the fire at': '6:00 am', 'Lay the food at': '9:00 am', 'Lift the hāngī at': '12:30 pm' }, why: '400 + 150 + 150 + 100 + 75 + 80 = 955 g x 50 = 47.75 kg; x 1.5 = 71.6. 13:00 back 0:30, 3:00, 0:30, 3:00.' },
    { in: { people: '10', meat: '500', stones: '2', heat: '2', cook: '4', serve: '18:00' }, out: { 'Meat to buy': '5 kg', 'Total food': '10.55 kg', 'Stones or irons': '21 kg', 'Light the fire at': '11:00 am' }, why: '1,055 g x 10 = 10.55 kg; x 2 = 21.1. 18:00 - 0:30 - 4:00 - 0:30 - 2:00 = 11:00.' },
    { in: { people: '50', heat: '6', cook: '6', serve: '12:00' }, out: { 'Light the fire at': '11:00 pm (day before)', 'Lay the food at': '5:00 am' }, why: '12:00 back 0:30, 6:00, 0:30 is 5:00 am, and 6 more hours is 11 pm the night before.' },
  ],
  'bbq-planner': [
    { in: { adults: '12', kids: '6', vegetarian: '2', appetite: 'normal' }, out: { Sausages: '26', 'Steaks, chops or patties': '13', 'Vegetarian portions': '4', 'Slices of bread': '30', 'Salad and sides': '3 kg', Sauce: '600 ml', 'Loaves of bread': '2' }, why: '15 adult serves, 2 of them vegetarian: 13 x 2 = 26 sausages and 2 x 2 = 4 portions. 30 slices / 18.' },
    { in: { adults: '4', kids: '0', vegetarian: '0', appetite: 'light' }, out: { Sausages: '6', 'Steaks, chops or patties': '3', 'Vegetarian portions': '0', 'Salad and sides': '600 g' }, why: '4 serves x 0.75 = 3: 6 sausages, 3 steaks and 600 g of salad.' },
    { in: { adults: '2', kids: '10', vegetarian: '4', appetite: 'normal' }, out: { 'Vegetarian portions': '6', Sausages: '8' }, why: '2 adults and 2 kids do not eat meat: 3 serves x 2 = 6 portions. 7 - 3 = 4 meat serves x 2 sausages.' },
  ],
  'steak-timer': [
    { in: { thickness: '2.5', doneness: 'mediumRare' }, out: { 'Each side': '3 min 30 s', 'Total cooking': '7 min 00 s', Rest: '4 min' }, why: '2.5 x 1.4 = 3.5 min a side; rest half of 7 = 3.5, shown as 4 min.' },
    { in: { thickness: '5', doneness: 'rare' }, out: { 'Each side': '5 min 00 s', Rest: '5 min', 'Centre temperature': '50 to 55°C' }, why: '5 cm x 1 min = 5 min a side.' },
  ],
  'sausage-sizzle': [
    { in: { sold: '200', price: '3', sausage: '0.8', extras: '0.3', fixed: '60', waste: '5' }, out: { Profit: '$309.00', 'Break even at': '33 sold', 'Sausages to buy': '210', 'Total sales': '$600.00' }, why: '1.10 x 1.05 = 1.155; 3 - 1.155 = 1.845 x 200 = 369 - 60 = 309; 60 / 1.845 = 32.5.' },
    { in: { sold: '100', price: '2', sausage: '1', extras: '0', fixed: '50', waste: '0' }, out: { Profit: '$50.00', 'Break even at': '50 sold', 'Profit on each one': '$1.00' }, why: '$1 margin x 100 - 50 = 50, and 50 / 1 = 50.' },
    { in: { price: '1', sausage: '1', extras: '0', waste: '0' }, error: 'Raise the price', why: 'Selling at cost never covers the fixed costs.' },
  ],
  'party-drinks': [
    { in: { guests: '40', hours: '4', drinkers: '70', wine: '50', bubbles: '10' }, out: { Wine: '12 bottles', Bubbles: '3 bottles', 'Beer, cider or RTDs': '45 bottles or cans', 'Dozens of beer': '4', 'Water and soft drink': '48 L', Ice: '20 kg' }, why: '28 x 4 = 112 drinks: 56 / 5 = 11.2; 11.2 / 5 = 2.2; 44.8 beers. 160 x 0.3 = 48 L.' },
    { in: { guests: '10', hours: '1', drinkers: '100', wine: '50', bubbles: '0' }, out: { Wine: '1 bottle', Bubbles: '0 bottles', 'Beer, cider or RTDs': '5 bottles or cans' }, why: '10 drinks: 5 glasses is one bottle, and 5 beers.' },
    { in: { wine: '80', bubbles: '30' }, error: 'more than 100%', why: '80 + 30 = 110%.' },
  ],
  'fish-chips-order': [
    { in: { adults: '2', kids: '2', hunger: 'normal', perScoop: '1.5', fishPrice: '4.5', chipsPrice: '5', extras: '0' }, out: { 'Scoops of chips': '2', 'Pieces of fish': '3', 'Estimated cost': '$23.50', 'Cost per person': '$5.88' }, why: '3 adult serves / 1.5 = 2 scoops; 2 x 5 + 3 x 4.50 = 23.50; / 4 = 5.875.' },
    { in: { adults: '1', kids: '0', hunger: 'big', perScoop: '1.5', fishPrice: '4.5', chipsPrice: '5', extras: '1' }, out: { 'Scoops of chips': '1', 'Pieces of fish': '2', 'Estimated cost': '$15.00' }, why: '1.4 / 1.5 = 0.93, up to 1 scoop; 1.4 up to 2 fish; 5 + 9 + 1 = 15.' },
  ],
  'baking-powder': [
    { in: { amount: '2', unit: 'cup', leaven: 'powder' }, out: { 'Baking powder': '4 tsp', 'Plain flour': '250 g' }, why: '2 teaspoons a cup x 2 cups; 2 x 125 g.' },
    { in: { amount: '250', unit: 'g', leaven: 'soda' }, out: { 'Baking soda': '1 tsp', 'Cream of tartar': '2 tsp', 'Plain flour in cups': '2' }, why: '250 g is 2 cups needing 4 tsp of powder: 4 x 1/4 and 4 x 1/2.' },
    { in: { amount: '0.25', unit: 'cup', leaven: 'soda' }, out: { 'Baking soda': '1/8 tsp', 'Cream of tartar': '1/4 tsp' }, why: 'A quarter cup needs 1/2 tsp of powder: a quarter of that is 1/8 and half of it is 1/4.' },
    { in: { amount: '5', unit: 'g', leaven: 'powder' }, out: { 'Baking powder': 'A pinch' }, why: '5 / 125 x 2 = 0.08 tsp, too little for a measuring spoon.' },
  ],
  'yeast-converter': [
    { in: { from: 'fresh', grams: '20', flour: '500' }, out: { 'Instant yeast': '6.6 g', 'Instant yeast in teaspoons': '2.1 tsp', 'Active dried yeast': '8 g', 'Instant yeast as a share of flour': '1.32%' }, why: '20 x 0.33 = 6.6, / 3.1 = 2.13; 20 x 0.4 = 8; 6.6 / 500 = 1.32%.' },
    { in: { from: 'instant', grams: '7', flour: '500' }, out: { 'Fresh yeast': '21.2 g', 'Active dried yeast': '8.5 g' }, why: '7 / 0.33 = 21.21; x 0.4 = 8.48.' },
  ],
  'sourdough-hydration': [
    { in: { flour: '500', water: '350', starter: '100', starterHydration: '100', salt: '10', target: '75' }, out: { 'True hydration': '72.7%', 'Dough will be': 'Soft, a good everyday loaf', 'To reach your target': 'Add 13 g of water', 'Dough weight': '960 g', 'Salt as a share of all flour': '1.8%', 'Baked loaf, about': '835 g' }, why: '(350 + 50) / (500 + 50) = 72.7%; 550 x 0.75 = 412.5; 10 / 550 = 1.8%; 960 x 0.87 = 835.' },
    { in: { flour: '500', water: '300', starter: '0', salt: '10', target: '60' }, out: { 'True hydration': '60%', 'Dough will be': 'Firm and easy to shape', 'To reach your target': 'Add 0 g of water' }, why: '300 / 500 = 60%, already at the target.' },
    { in: { flour: '500', water: '400', starter: '0', target: '75' }, out: { 'True hydration': '80%', 'Dough will be': 'Wet, needs folds and practice', 'To reach your target': 'Use 25 g less water' }, why: '400 / 500 = 80%; 75% needs 375 g.' },
    { in: { flour: '500', water: '450', starter: '0', target: '75' }, out: { 'True hydration': '90%', 'Dough will be': 'Very wet, like ciabatta' }, why: '450 / 500 = 90%.' },
  ],
  'egg-size': [
    { in: { eggs: '4', from: 's7', to: 's6' }, out: { Use: '5 size 6 eggs', 'Exact equivalent': '4.68 eggs', 'Beaten egg to weigh out': '218 g', 'Difference if you use whole eggs': '+6.9%' }, why: '4 x 62 = 248 g / 53 = 4.68; 248 x 0.88 = 218; 265 / 248 = 1.0685.' },
    { in: { eggs: '1', from: 's8', to: 's6' }, out: { Use: '1 size 6 egg', 'Difference if you use whole eggs': '-22.1%' }, why: '68 / 53 = 1.28, so one egg; 53 / 68 = 0.779.' },
    { in: { eggs: '1', from: 's8', to: 's4' }, out: { Use: '2 size 4 (pullet) eggs', 'Exact equivalent': '1.94 eggs' }, why: '68 / 35 = 1.94, so two.' },
  ],
  'jam-sugar': [
    { in: { fruit: '1.5', pectin: 'high', jar: '350' }, out: { Sugar: '1.5 kg', 'Jars to sterilise': '6', 'Jam made, about': '2.42 kg', 'Lemon juice': '0 tbsp', 'Jars filled': '5.2' }, why: '1,500 / 0.62 = 2,419 g; / 1.33 = 1,819 ml; / 350 = 5.2.' },
    { in: { fruit: '1', pectin: 'low', jar: '250' }, out: { Sugar: '800 g', 'Jars to sterilise': '4', 'Lemon juice': '4 tbsp' }, why: '800 / 0.62 / 1.33 = 970 ml; / 250 = 3.9.' },
  ],
  'coffee-ratio': [
    { in: { method: 'plunger', cups: '2', ml: '250', price: '16', bag: '200' }, out: { Coffee: '33.3 g', 'Level tablespoons, about': '6.7', Water: '500 ml', 'Cost per cup': '$1.33', 'Cups from a bag': '12' }, why: '500 / 15 = 33.3 g, 16.67 g a cup; / 200 x 16 = 1.33; 200 / 16.67 = 12.' },
    { in: { method: 'custom', ratio: '10', cups: '1', ml: '200', price: '16', bag: '200' }, out: { Coffee: '20 g', 'Cost per cup': '$1.60', 'Cups from a bag': '10' }, why: '200 / 10 = 20 g, a tenth of a $16 bag.' },
    { in: { method: 'espresso', cups: '2', price: '16', bag: '200' }, out: { Coffee: '36 g', Water: '72 ml', 'Cost per cup': '$1.44' }, why: 'Two 36 ml doubles at 1:2 is 72 / 2 = 36 g, 18 g a cup x $0.08 a gram.' },
  ],
  'rice-pasta-portions': [
    { in: { food: 'white', people: '4', serve: 'main' }, out: { 'Weigh out uncooked': '300 g', 'Per person': '75 g', 'Cooked weight, about': '840 g', Water: '450 ml' }, why: '4 x 75 = 300; x 2.8 = 840; x 1.5 = 450.' },
    { in: { food: 'pasta', people: '2', serve: 'big' }, out: { 'Weigh out uncooked': '280 g', 'Cooked weight, about': '616 g', Water: '2.8 L, then drain' }, why: '100 x 1.4 x 2 = 280; x 2.2 = 616; 1 L per 100 g.' },
  ],
  'food-safety-time': [
    { in: { food: 'leftovers', date: '2026-12-24', now: '2026-12-28', hours: '1' }, out: { Verdict: 'OK to eat or keep chilled', 'Last day to eat it': 'Monday, 28 December 2026', 'Time out of the fridge': 'Under 2 hours: fine' }, why: 'Four days after the 24th is the 28th, so today is the last day.' },
    { in: { food: 'leftovers', date: '2026-12-23', now: '2026-12-28', hours: '1' }, out: { Verdict: 'Throw it out: more than 4 days old', 'Last day to eat it': 'Sunday, 27 December 2026' }, why: 'Five days is over the 4 day limit for leftovers you reheat.' },
    { in: { food: 'cold', date: '2026-12-25', now: '2026-12-28', hours: '1' }, out: { Verdict: 'Throw it out: more than 2 days old' }, why: 'Three days is over the 2 day limit for rice and food eaten cold.' },
    { in: { food: 'ham', date: '2026-12-25', now: '2027-01-01', hours: '1' }, out: { Verdict: 'OK to eat or keep chilled', 'Last day to eat it': 'Friday, 1 January 2027' }, why: 'Seven days after Christmas Day is New Year’s Day.' },
    { in: { food: 'leftovers', date: '2026-12-28', now: '2026-12-28', hours: '5' }, out: { Verdict: 'Throw it out: too long out of the fridge', 'Last day to eat it': 'Do not eat it', 'Time out of the fridge': 'Over 4 hours: bin it' }, why: '5 hours is over the 4 hour limit, so no later date is safe.' },
    { in: { food: 'leftovers', date: '2026-12-28', now: '2026-12-28', hours: '3' }, out: { Verdict: 'Eat it now or throw it out, do not keep it', 'Last day to eat it': 'Now', 'Time out of the fridge': '2 to 4 hours: eat now' }, why: '3 hours is between 2 and 4.' },
    { in: { food: 'useBy', date: '2026-12-27', now: '2026-12-28', hours: '0' }, out: { Verdict: 'Do not eat it: past its use-by date' }, why: 'One day past a use-by date.' },
    { in: { food: 'bestBefore', date: '2026-12-27', now: '2026-12-28', hours: '0' }, out: { Verdict: 'Past its best but may be fine: check it first', 'Best until': 'Sunday, 27 December 2026' }, why: 'Best-before is about quality, not safety.' },
  ],
};
export default cases;
