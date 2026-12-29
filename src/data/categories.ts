export const CATEGORIES = [
  ['tax-pay', 'Tax and pay', 'PAYE, secondary tax, tax codes and what actually lands in your account.'],
  ['kiwisaver-retirement', 'KiwiSaver and retirement', 'Contributions, fees, NZ Super and how long the money lasts.'],
  ['mortgages', 'Mortgages', 'Repayments, refixing, break fees and paying it off sooner.'],
  ['property', 'Buying and owning property', 'Deposits, sale costs, rates, yields and property tax rules.'],
  ['renting', 'Renting and flatting', 'Rent, bonds, notice periods and splitting the flat bills.'],
  ['family-benefits', 'Family and support', 'Working for Families, childcare, parental leave and raising kids.'],
  ['work-leave', 'Work and leave', 'Annual leave, public holidays, shifts, contracts and wages.'],
  ['business', 'Business and contracting', 'GST, provisional tax, pricing, invoices and claims.'],
  ['saving-investing', 'Saving, investing and debt', 'Term deposits, PIEs, sharemarket returns and clearing debt.'],
  ['household-budget', 'Household budget', 'Groceries, bills, subscriptions and the cost of everyday life.'],
  ['energy', 'Power and heating', 'Power plans, heat pumps, firewood, solar and hot water.'],
  ['driving', 'Cars and driving', 'Fuel, RUC, EVs, licences, fines and running costs.'],
  ['travel-distance', 'Distances and travel', 'Drive times, ferries, flights and getting around Aotearoa.'],
  ['dates-time', 'Dates and time', 'Public holidays, school terms, Matariki, daylight saving and countdowns.'],
  ['outdoors', 'Outdoors', 'Tramping, sun, wind, sea, fishing and hunting.'],
  ['home-diy', 'Building and DIY', 'Paint, decks, concrete, fences, insulation and quotes.'],
  ['farm-garden', 'Farm and garden', 'Stocking rates, pasture, planting times and the vege patch.'],
  ['health-fitness', 'Health and fitness', 'Standard drinks, running, nutrition, sleep and pregnancy.'],
  ['food-cooking', 'Food and cooking', 'Hāngī to pavlova: conversions, timings and catering.'],
  ['learning-everyday', 'Learning and everyday', 'NCEA, te reo Māori, NZ checks, units and handy converters.'],
] .map(([id, name, blurb]) => ({ id, name, blurb }));

/** How the 20 topics are arranged on the home page, the full list and the footer. */
export const GROUPS = [
  { id: 'money', name: 'Money', ids: ['tax-pay', 'kiwisaver-retirement', 'saving-investing', 'household-budget'] },
  { id: 'home', name: 'Home', ids: ['mortgages', 'property', 'renting', 'energy'] },
  { id: 'work', name: 'Work and family', ids: ['work-leave', 'business', 'family-benefits', 'learning-everyday'] },
  { id: 'out', name: 'Out and about', ids: ['driving', 'travel-distance', 'outdoors', 'dates-time'] },
  { id: 'daily', name: 'Daily life', ids: ['home-diy', 'farm-garden', 'food-cooking', 'health-fitness'] },
];
