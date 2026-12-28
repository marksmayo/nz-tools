import { money } from '../../lib/format';
import { dollars, whole } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const dog = { showIf: { field: 'pet', in: ['dog'] } };
const cat = { showIf: { field: 'pet', in: ['cat'] } };

export default defineTool({
  slug: 'pet-cost',
  category: 'household-budget',
  title: 'Cost of owning a dog or cat',
  summary: 'Work out what a dog or cat will cost in the first year, each year after and over its whole life, with your own prices.',
  keywords: ['cost of owning a dog nz', 'cost of owning a cat nz', 'puppy costs', 'pet budget calculator'],
  inputs: {
    pet: { type: 'select', label: 'Pet', options: { dog: 'Dog', cat: 'Cat' }, default: 'dog' },
    setup: dollars('Buying, desexing, first vaccinations, microchip and gear', 1200, { max: 100_000, help: 'Once only. Adopting from a rescue often includes most of these.' }),
    dogFood: dollars('Dog food', 20, { max: 1000, suffix: 'a week', ...dog }),
    catFood: dollars('Cat food and litter', 15, { max: 1000, suffix: 'a week', ...cat }),
    registration: dollars('Dog registration', 150, { max: 5000, suffix: 'a year', help: 'Set by your council. Required every year from 3 months old.', ...dog }),
    vet: dollars('Vet checks, vaccinations, flea and worm treatment', 450, { max: 50_000, suffix: 'a year' }),
    insurance: dollars('Pet insurance or vet savings', 400, { max: 50_000, suffix: 'a year' }),
    other: dollars('Boarding, grooming, toys', 200, { max: 50_000, suffix: 'a year' }),
    dogYears: whole('Years you expect to have the dog', 13, { min: 1, max: 30, ...dog }),
    catYears: whole('Years you expect to have the cat', 15, { min: 1, max: 30, ...cat }),
  },
  how: [
    'Yearly cost = food x 52 + registration (dogs) + vet care + insurance + everything else. Lifetime cost adds the once-only costs.',
    'The starting prices are estimates to replace with your own. For comparison, a survey figure quoted by Westpac in 2025 put the average dog at about $1,686 a year.',
    'Prices are in today\'s dollars. Emergency surgery can run to thousands, so plan for it with insurance or savings.',
  ],
  sources: ['pet-costs'],
  run({ pet, setup, dogFood, catFood, registration, vet, insurance, other, dogYears, catYears }) {
    const [food, council, years] = pet === 'dog' ? [dogFood * 52, registration, dogYears] : [catFood * 52, 0, catYears];
    const year = food + council + vet + insurance + other;
    return {
      results: [
        { label: 'Cost a year', value: money(year, 0) },
        { label: 'First year', value: money(year + setup, 0) },
        { label: 'Lifetime cost', value: money(year * years + setup, 0) },
        { label: 'Cost a week', value: money(year / 52) },
        { label: 'Food a year', value: money(food, 0) },
      ],
    };
  },
});
