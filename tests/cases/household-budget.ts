import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'household-budget-planner': [
    {
      in: { period: 'weekly', income: '1000', other: '200', housing: '400', food: '200', utilities: '100', transport: '100', insurance: '50', kids: '50', debt: '0', fun: '100', savings: '100' },
      out: { 'Left over': '$100.00', 'Total income': '$1,200.00', 'Total going out': '$1,100.00', 'Over a year': '$5,200', 'Housing share of income': '33.3%', 'Savings share of income': '8.3%' },
      why: '1,200 - 1,100 = 100 a week, x 52 = 5,200. 400 / 1,200 = 33.3%.',
    },
    {
      in: { period: 'monthly', income: '1000', other: '0', housing: '400', food: '200', utilities: '100', transport: '100', insurance: '50', kids: '50', debt: '0', fun: '100', savings: '100' },
      out: { 'Short by': '$100.00', 'Over a year': '-$1,200' },
      why: '1,000 - 1,100 = -100 a month, x 12.',
    },
  ],
  'grocery-budget': [
    {
      in: { adults: '2', teens: '0', kids: '2', little: '0', level: 'basic', adult: '100', other: '20' },
      out: { 'Weekly grocery budget': '$378', 'Food only': '$358', 'Each month': '$1,637', 'Each year': '$19,643', 'Food per person per day': '$12.78' },
      why: 'A child is 49.83 / 63.175 = 0.78876 of an adult: (2 + 1.57752) x 100 = 357.75, plus 20.',
    },
    {
      in: { adults: '1', teens: '1', kids: '0', little: '1', level: 'generous', adult: '100', other: '0' },
      out: { 'Weekly grocery budget': '$402', 'Food per person per day': '$19.14' },
      why: '(1 + 71.39 / 63.175 + 0.55) x 100 x 1.5 = 402.01; / 21 = 19.14.',
    },
    {
      in: { adults: '0', teens: '0', kids: '0', little: '0' },
      error: 'at least one person',
      why: 'Nobody to feed.',
    },
  ],
  'unit-price': [
    {
      in: { priceA: '6.5', sizeA: '500', unitA: 'g', priceB: '11.9', sizeB: '1', unitB: 'kg' },
      out: { 'Better value': 'Pack B', 'Pack A unit price': '$1.30 per 100 g', 'Pack B unit price': '$1.19 per 100 g', 'Saving on the same amount': '8.5%' },
      why: '6.50 / 5 = 1.30 and 11.90 / 10 = 1.19. 0.11 / 1.30 = 8.5%.',
    },
    {
      in: { priceA: '4', sizeA: '2', unitA: 'l', priceB: '1', sizeB: '500', unitB: 'ml' },
      out: { 'Better value': 'The same', 'Pack A unit price': '$0.20 per 100 ml' },
      why: '4 / 20 = 0.20 and 1 / 5 = 0.20.',
    },
    {
      in: { priceA: '6', sizeA: '12', unitA: 'each', priceB: '6', sizeB: '10', unitB: 'each' },
      out: { 'Better value': 'Pack A', 'Pack B unit price': '$0.60 per item' },
      why: '0.50 each against 0.60 each.',
    },
    {
      in: { unitA: 'g', unitB: 'ml' },
      error: 'matching measures',
      why: 'Weight cannot be compared with volume.',
    },
    {
      in: { priceA: '2', sizeA: '200', unitA: 'each', priceB: '2.25', sizeB: '300', unitB: 'each' },
      out: { 'Better value': 'Pack B', 'Pack A unit price': '1c per item', 'Pack B unit price': '0.75c per item', 'Saving on the same amount': '25%' },
      why: '200 / 200 = 1 cent and 225 / 300 = 0.75 cents.',
    },
  ],
  'supermarket-specials': [
    {
      in: { single: '3.8', deal: 'multi', count: '3', total: '10', used: '100' },
      out: { 'Better buy': 'The deal', 'Price each in the deal': '$3.33', 'Saving on the shelf price': '12.3%', 'Items to use before it pays off': '3' },
      why: '10 / 3 = 3.33; 1 - 3.33 / 3.80 = 12.3%. 10 / 3.80 = 2.6, so 3.',
    },
    {
      in: { single: '3.8', deal: 'multi', count: '3', total: '10', used: '80' },
      out: { 'Better buy': 'Single items', 'Price per item you use': '$4.17' },
      why: '3.3333 / 0.8 = 4.17, more than 3.80.',
    },
    {
      in: { single: '3', deal: 'free', buy: '2', free: '1', used: '100' },
      out: { 'Price each in the deal': '$2.00', 'Saving on the shelf price': '33.3%', 'Cost of the deal': '$6.00', 'Items to use before it pays off': '2' },
      why: 'Pay 6 for three.',
    },
    {
      in: { single: '4', deal: 'off', off: '50', used: '100' },
      out: { 'Price each in the deal': '$3.00', 'Saving on the shelf price': '25%', 'Cost of the deal': '$6.00' },
      why: '4 + 2 = 6 for two.',
    },
    {
      in: { single: '3.8', deal: 'multi', count: '3', total: '12', used: '100' },
      out: { 'Better buy': 'Single items', 'Items to use before it pays off': 'Never at this price' },
      why: '12 / 3.80 = 3.2, so you would need to use 4 of a pack of 3.',
    },
  ],
  'annual-bills-smoothing': [
    {
      in: { bills: 'Rates, 650, quarterly\nInsurance, $1300, Yearly\n\nPower, 100, 26', frequency: 'fortnightly' },
      out: { 'Set aside each payday': '$250.00', 'Bills in a year': '$6,500.00', 'Largest single bill': '$1,300.00', 'Bills listed': '3' },
      why: '2,600 + 1,300 + 2,600 = 6,500, / 26 = 250.',
    },
    {
      in: { bills: 'Rates 650' },
      error: 'Check this line: "Rates 650"',
      why: 'There are no commas, so no amount can be read.',
    },
    {
      in: { bills: 'Rates, , yearly' },
      error: 'Check this line',
      why: 'The amount is missing.',
    },
    {
      in: { bills: 'Rates, 0, yearly' },
      error: 'at least one bill',
      why: 'A zero bill leaves nothing to smooth.',
    },
  ],
  'subscription-cost': [
    {
      in: { subs: 'News, 180, yearly\nMusic, 25, monthly', rise: '5' },
      out: { 'Subscriptions cost a year': '$480.00', 'A month': '$40.00', 'Over 10 years': '$6,037', 'Biggest one': 'Music' },
      why: '180 + 300 = 480. Adding 480 x 1.05^k for ten years gives 6,037.39.',
    },
    {
      in: { subs: 'Gym, 10, weekly', rise: '0' },
      out: { 'Subscriptions cost a year': '$520.00', 'Over 10 years': '$5,200' },
      why: '10 x 52 = 520, x 10.',
    },
    {
      in: { subs: 'Free app, 0, monthly' },
      error: 'at least one subscription',
      why: 'Nothing is being paid.',
    },
  ],
  'coffee-cost': [
    {
      in: { cups: '5', price: '6', beans: '0.9', milk: '0.6', machine: '600' },
      out: { 'Bought coffee a year': '$1,560.00', 'Made at home a year': '$390.00', 'Saving a year at home': '$1,170.00', 'Machine pays for itself in': '27 weeks', 'Five-year saving after the machine': '$5,250.00' },
      why: '260 cups x 6 and x 1.50. 600 / 22.50 a week = 26.7 weeks. 5 x 1,170 - 600.',
    },
    {
      in: { cups: '1', price: '1', beans: '1', milk: '0.5', machine: '100' },
      out: { 'Saving a year at home': '-$26.00', 'Machine pays for itself in': 'Never at these prices' },
      why: '52 x (1 - 1.50) = -26.',
    },
  ],
  'smoking-cost': [
    {
      in: { perDay: '10', price: '40', size: '20', quit: 'false', today: '2026-04-11' },
      out: { 'Cost a year': '$7,300.00', 'Cost a week': '$140.00', 'Cost over 10 years': '$73,000' },
      why: 'Half a pack is 20 a day, x 365 and x 7.',
    },
    {
      in: { perDay: '10', price: '40', size: '20', quit: 'true', quitDate: '2026-01-01', today: '2026-04-11' },
      out: { 'Saved since you quit': '$2,000.00', 'Days smoke-free': '100', 'Cigarettes not smoked': '1,000' },
      why: '30 + 28 + 31 + 11 = 100 days at 20 a day.',
    },
    {
      in: { quit: 'true', quitDate: '2026-05-02', today: '2026-05-01' },
      error: 'quit date is after',
      why: 'The quit date is a day later.',
    },
  ],
  'vaping-cost': [
    {
      in: { kind: 'pods', pods: '2', podPrice: '13', devices: '2', devicePrice: '30' },
      out: { 'Cost a year': '$1,412.00', 'Cost a week': '$27.15', 'Pods or liquid and coils': '$1,352.00', Devices: '$60.00', 'Cost over 5 years': '$7,060' },
      why: '104 x 13 = 1,352, plus 60. / 52 = 27.15.',
    },
    {
      in: { kind: 'refill', ml: '3', bottle: '30', bottlePrice: '20', coils: '2', coilPrice: '5', devices: '0' },
      out: { 'Cost a year': '$850.00', Devices: '$0.00' },
      why: '1,095 ml is 36.5 bottles = 730; 24 coils = 120.',
    },
  ],
  'lunch-savings': [
    {
      in: { bought: '5', swap: '3', price: '16', packed: '5', weeks: '46', minutes: '10' },
      out: { 'Saving a year': '$1,518.00', 'You spend now a year': '$3,680.00', 'You would spend a year': '$2,162.00', 'Hours making lunch a year': '23', 'Saving per hour of making': '$66.00' },
      why: '3 x 11 x 46 = 1,518. 138 lunches x 10 min = 23 h. 1,518 / 23 = 66.',
    },
    {
      in: { bought: '2', swap: '2', price: '10', packed: '10', weeks: '10', minutes: '30' },
      out: { 'Saving a year': '$0.00', 'You would spend a year': '$200.00' },
      why: 'No difference in price: 2 x 10 x 10 = 200 either way.',
    },
    {
      in: { bought: '2', swap: '3' },
      error: 'cannot swap more',
      why: 'Three is more than two.',
    },
  ],
  'christmas-budget': [
    {
      in: { today: '2026-10-02', frequency: 'fortnightly', gifts: '600', food: '300', travel: '250', extras: '50', saved: '0' },
      out: { 'Put aside each payday': '$200.00', 'Christmas total': '$1,200.00', 'Paydays to go': '6', 'Days to Christmas': '84' },
      why: '29 + 30 + 25 = 84 days = 6 fortnights; 1,200 / 6 = 200.',
    },
    {
      in: { today: '2026-12-25', frequency: 'monthly', gifts: '600', food: '300', travel: '250', extras: '50', saved: '0' },
      out: { 'Put aside each payday': '$100.00', 'Paydays to go': '12', 'Days to Christmas': '365' },
      why: 'On Christmas Day it plans for 25 December 2027, 12 months away.',
    },
    {
      in: { today: '2026-12-20', frequency: 'weekly', gifts: '600', food: '300', travel: '250', extras: '0', saved: '150' },
      out: { 'Put aside each payday': '$1,000.00', 'Still to save': '$1,000.00', 'Paydays to go': '0' },
      why: 'Five days is less than a week, so 1,150 - 150 is due now.',
    },
  ],
  'gift-budget': [
    {
      in: { adults: '6', kids: '4', each: '40', kid: '25', santa: '60' },
      out: { 'Each adult saves': '$140.00', 'Each adult spends now': '$300.00', 'With Secret Santa': '$160.00', 'Whole whānau saves': '$840.00', 'Fewer presents to buy': '24' },
      why: '5 x 40 + 4 x 25 = 300; 60 + 100 = 160. 30 adult presents become 6.',
    },
    {
      in: { adults: '3', kids: '0', each: '20', santa: '50' },
      out: { 'Each adult saves': '-$10.00', 'Fewer presents to buy': '3' },
      why: '2 x 20 = 40 against 50.',
    },
  ],
  'water-usage': [
    {
      in: { people: '2', minutes: '7', flow: '9', flushes: '5', flush: '6', taps: '25', loads: '5', load: '80', garden: '60', price: '2.46', waste: '4.28', share: '78.5', fixed: '355.9' },
      out: { 'Litres a day': '422 litres', 'Per person a day': '211 litres', 'Cost a year': '$1,251.72', 'Water charge': '$378.66', 'Wastewater charge': '$873.06', 'Water a year': '153.9 cubic metres' },
      why: '126 + 60 + 50 + 400 / 7 + 900 / 7 = 421.71 litres; x 0.365 = 153.93 units. x 2.46 = 378.66; x 0.785 x 4.28 + 355.90 = 873.06.',
    },
    {
      in: { people: '1', minutes: '10', flow: '10', flushes: '0', taps: '0', loads: '0', garden: '0', price: '2', waste: '0', fixed: '0' },
      out: { 'Litres a day': '100 litres', 'Cost a year': '$73.00' },
      why: '100 x 365 = 36,500 litres at 2 per 1,000.',
    },
  ],
  'broadband-comparison': [
    {
      in: { term: '12', monthlyA: '90', promoA: '70', monthsA: '6', setupA: '15', creditA: '0', monthlyB: '80', promoB: '80', monthsB: '0', setupB: '100', creditB: '150' },
      out: { 'Cheaper plan': 'Plan B', Saving: '$65.00', 'Plan A total': '$975.00', 'Plan B total': '$910.00', 'Plan A average': '$81.25 a month', 'Plan B average': '$75.83 a month' },
      why: 'A: 6 x 70 + 6 x 90 + 15 = 975. B: 12 x 80 + 100 - 150 = 910.',
    },
    {
      in: { term: '3', monthlyA: '90', promoA: '70', monthsA: '6', setupA: '15', creditA: '0', monthlyB: '80', promoB: '80', monthsB: '0', setupB: '100', creditB: '0' },
      out: { 'Cheaper plan': 'Plan A', 'Plan A total': '$225.00', 'Plan B total': '$340.00' },
      why: 'A: 3 x 70 + 15. B: 3 x 80 + 100.',
    },
  ],
  'mobile-plan': [
    {
      in: { use: '5', pack: '20', days: '28', packExtra: '10', plan: '40', planData: '12', planExtra: '10', packData: '4' },
      out: { 'Cheaper for you': 'Prepay', 'Saving a year': '$140.71', 'Prepay a year': '$339.29', 'Plan a year': '$480.00', 'Prepay packs a year': '13', 'Extra data on prepay': '7.9 GB a year' },
      why: '365 / 28 = 13.0357 packs = 260.71. 60 GB less 52.14 included = 7.857 GB at 10.',
    },
    {
      in: { use: '15', pack: '20', days: '28', packExtra: '10', plan: '40', planData: '12', planExtra: '10', packData: '20' },
      out: { 'Prepay a year': '$260.71', 'Plan a year': '$840.00', 'Extra data on prepay': '0 GB a year' },
      why: 'Plan: 480 + 3 GB x 12 x 10 = 840.',
    },
  ],
  'appliance-buy-or-repair': [
    {
      in: { repair: '280', repairYears: '4', repairRun: '90', replace: '1100', replaceYears: '10', replaceRun: '60' },
      out: { 'Better value': 'Repair it', 'Repair costs': '$160.00 a year', 'Replacing costs': '$170.00 a year', 'Most a repair is worth': '$320.00' },
      why: '280 / 4 + 90 = 160; 1,100 / 10 + 60 = 170. (170 - 90) x 4 = 320.',
    },
    {
      in: { repair: '500', repairYears: '2', repairRun: '0', replace: '1000', replaceYears: '10', replaceRun: '0' },
      out: { 'Better value': 'Replace it', 'Most a repair is worth': '$200.00' },
      why: '250 a year against 100. 100 x 2 = 200.',
    },
  ],
  'pet-cost': [
    {
      in: { pet: 'dog', setup: '1200', dogFood: '20', registration: '150', vet: '450', insurance: '400', other: '200', dogYears: '13' },
      out: { 'Cost a year': '$2,240', 'First year': '$3,440', 'Lifetime cost': '$30,320', 'Cost a week': '$43.08', 'Food a year': '$1,040' },
      why: '1,040 + 150 + 450 + 400 + 200 = 2,240. x 13 + 1,200 = 30,320.',
    },
    {
      in: { pet: 'cat', setup: '300', catFood: '15', vet: '450', insurance: '400', other: '200', catYears: '15' },
      out: { 'Cost a year': '$1,830', 'First year': '$2,130', 'Lifetime cost': '$27,750' },
      why: '780 + 450 + 400 + 200 = 1,830. x 15 + 300 = 27,750.',
    },
  ],
  'tipping-bill-split': [
    {
      in: { bill: '240', people: '4', drinks: '60', drinkers: '3', holiday: '15', card: '2', tip: '0' },
      out: { 'Each person who had alcohol pays': '$76.25', 'Everyone else pays': '$52.79', 'Total to pay': '$281.52', 'Surcharges and tip': '$41.52', 'Even split': '$70.38' },
      why: '1.15 x 1.02 = 1.173. Food 180 / 4 = 45 x 1.173 = 52.785; alcohol 20 x 1.173 = 23.46 more.',
    },
    {
      in: { bill: '100', people: '4', drinks: '0', drinkers: '0', holiday: '0', card: '0', tip: '10' },
      out: { 'Everyone else pays': '$27.50', 'Total to pay': '$110.00' },
      why: '110 / 4 = 27.50.',
    },
    {
      in: { bill: '50', drinks: '60' },
      error: 'cannot cost more',
      why: '60 is more than the 50 bill.',
    },
    {
      in: { people: '2', drinkers: '3' },
      error: 'more drinkers than people',
      why: 'Three of two people cannot drink.',
    },
    {
      in: { drinks: '60', drinkers: '0' },
      error: 'how many people share',
      why: 'Someone has to pay for the alcohol.',
    },
  ],
  'percentage-off': [
    {
      in: { price: '120', first: '30', second: '10', voucher: '5.6' },
      out: { 'You pay': '$70.00', 'You save': '$50.00', 'Total discount': '41.7%', 'After the first discount': '$84.00', 'After both discounts': '$75.60' },
      why: '120 x 0.7 = 84, x 0.9 = 75.60, less 5.60. 50 / 120 = 41.7%.',
    },
    {
      in: { price: '50', first: '0', second: '0', voucher: '80' },
      out: { 'You pay': '$0.00', 'Total discount': '100%' },
      why: 'The voucher is worth more than the item.',
    },
  ],
  'eating-out-vs-home': [
    {
      in: { nights: '2', people: '4', meal: '18', delivery: '8', home: '6' },
      out: { 'Takeaways cost a year': '$8,320.00', 'Same dinners at home': '$2,496.00', 'Saving if you always cooked': '$5,824.00', 'Saving from one less a week': '$2,912.00', 'One takeaway night': '$80.00' },
      why: '4 x 18 + 8 = 80 a night, x 104. 24 x 104 = 2,496. (80 - 24) x 52 = 2,912.',
    },
    {
      in: { nights: '1', people: '1', meal: '10', delivery: '0', home: '4' },
      out: { 'Takeaways cost a year': '$520.00', 'Saving if you always cooked': '$312.00' },
      why: '10 x 52 and 6 x 52.',
    },
  ],
  'insurance-excess': [
    {
      in: { lowExcess: '400', lowPremium: '1150', highExcess: '1000', highPremium: '980', years: '7' },
      out: { 'Better for you': 'Higher excess', 'Break-even': '3.5 years between claims', 'Premium saved each year': '$170.00', 'Lower excess average cost': '$1,207.14 a year', 'Higher excess average cost': '$1,122.86 a year' },
      why: '600 / 170 = 3.53. 1,150 + 400 / 7 and 980 + 1,000 / 7.',
    },
    {
      in: { lowExcess: '400', lowPremium: '1150', highExcess: '1000', highPremium: '980', years: '2' },
      out: { 'Better for you': 'Lower excess' },
      why: '1,150 + 200 = 1,350 against 980 + 500 = 1,480.',
    },
    {
      in: { lowExcess: '400', lowPremium: '1150', highExcess: '400', highPremium: '980' },
      error: 'must be more than',
      why: 'Both excesses are 400.',
    },
    {
      in: { lowExcess: '400', lowPremium: '1150', highExcess: '1000', highPremium: '1150' },
      error: 'does not lower the premium',
      why: 'Both premiums are 1,150.',
    },
  ],
  'health-insurance-worth': [
    {
      in: { premium: '1000', rise: '10', growth: '5', surgery: '3000', inflation: '4', years: '3' },
      out: { 'Fund if you invest the premiums': '$3,641', 'Premiums over that time': '$3,310', 'Premium in the last year': '$1,210', 'Operation cost by then': '$3,375', 'Fund first covers one operation': 'After year 3' },
      why: 'Fund: 1,050; (1,050 + 1,100) x 1.05 = 2,257.50; (2,257.50 + 1,210) x 1.05 = 3,640.88. 3,000 x 1.04^3 = 3,374.59.',
    },
    {
      in: { premium: '1000', rise: '10', growth: '5', surgery: '3000', inflation: '4', years: '1' },
      out: { 'Fund if you invest the premiums': '$1,050', 'Fund first covers one operation': 'Not within 1 year' },
      why: '1,050 is less than 3,120.',
    },
  ],
  'cost-per-use': [
    {
      in: { priceA: '60', usesA: '40', careA: '0', resaleA: '0', priceB: '280', usesB: '300', careB: '30', resaleB: '40' },
      out: { 'Better value': 'Item B', 'Item A per use': '$1.50', 'Item B per use': '$0.90', 'Uses for item B to match item A': '180' },
      why: '60 / 40 = 1.50; 270 / 300 = 0.90; 270 / 1.50 = 180.',
    },
    {
      in: { priceA: '0', careA: '0', resaleA: '0', priceB: '100' },
      out: { 'Better value': 'Item A', 'Uses for item B to match item A': 'It cannot beat a free item' },
      why: 'Item A is free.',
    },
  ],
  'rubbish-cost': [
    {
      in: { bags: '1.5', bag: '4.5', bin: '32', every: '12', setup: '0' },
      out: { 'Cheaper option': 'Bags', 'Saving a year': '$33.00', 'Bags cost a year': '$351.00', 'Bin costs in the first year': '$384.00', 'Break-even': '1.6 bags a week' },
      why: '78 bags x 4.50 = 351; 32 x 12 = 384; 384 / 234 = 1.64.',
    },
    {
      in: { bags: '3', bag: '4.5', bin: '10', every: '52', setup: '30' },
      out: { 'Cheaper option': 'Wheelie bin', 'Saving a year': '$152.00', 'Break-even': '2.4 bags a week' },
      why: '156 x 4.50 = 702; 520 + 30 = 550; 550 / 234 = 2.35.',
    },
  ],
  'spending-cut-impact': [
    {
      in: { cut: '10', growth: '5.2' },
      out: { 'After 10 years': '$6,769', 'After 5 years': '$2,958', 'After 1 year': '$533.15', 'Of the 10-year total, growth is': '$1,569' },
      why: 'Adding 10 a week, growing at 1.052^(1/52) a week, step by step: 533.15 after 52, 2,957.76 after 260 and 6,768.78 after 520 weeks.',
    },
    {
      in: { cut: '20', growth: '0' },
      out: { 'After 10 years': '$10,400', 'After 1 year': '$1,040.00', 'Of the 10-year total, growth is': '$0' },
      why: '20 x 52 = 1,040 a year.',
    },
  ],
};
export default cases;
