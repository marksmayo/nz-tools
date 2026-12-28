import { addDays, addMonths, diffDays, shortDate } from '../../lib/dates';
import { plural } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'passport-expiry',
  category: 'travel-distance',
  title: 'Passport validity checker',
  summary: 'Check whether your passport lasts long enough for your trip under the six-month rule, and the latest date to apply for a new one.',
  keywords: ['passport 6 month rule nz', 'nz passport expiry check', 'when to renew nz passport', 'passport validity for travel'],
  inputs: {
    today: { type: 'date', label: 'Today', default: 'today' },
    expiry: { type: 'date', label: 'Passport expires', default: '2030-06-30' },
    arrive: { type: 'date', label: 'You arrive overseas', default: '2028-03-01' },
    back: { type: 'date', label: 'You leave to come home', default: '2028-03-21' },
    rule: { type: 'select', label: 'Validity the country asks for', options: { 6: '6 months', 3: '3 months', 0: 'Valid for the stay' }, default: '6', help: 'Look this up for each country, including where you change planes.' },
    from: { type: 'select', label: 'Counted from', options: { arrive: 'The day you arrive', back: 'The day you leave' }, default: 'back', help: 'Leaving is the safer choice if you are not sure.' },
    wait: { type: 'number', label: 'Time to allow for a new passport', default: 28, min: 1, max: 365, integer: true, suffix: 'days', help: 'NZ Passports has advised allowing up to 20 working days, about 28 days, plus delivery.' },
  },
  how: [
    'Many countries want your passport to be valid for three or six months past your trip. The tool adds those months to your arrival or departure date and compares the result with the expiry date.',
    'New Zealand adult passports last 10 years. Passports for children aged 15 and under last 5 years. Rules differ by country and airline, so check SafeTravel and the embassy before you book. Visa rules are not covered.',
  ],
  sources: ['passports'],
  run({ today, expiry, arrive, back, rule, from, wait }) {
    if (back < arrive) throw new ToolError('The date you come home must be on or after the date you arrive.');
    const months = Number(rule);
    const needed = addMonths(from === 'back' ? back : arrive, months);
    const must = needed > back ? needed : back;
    const ok = expiry >= must;
    const apply = addDays(arrive, -wait);
    const latest = addMonths(expiry, -months);
    return {
      results: [
        { label: 'Result', value: ok ? 'Your passport lasts long enough' : 'Renew before you travel' },
        { label: 'Must be valid until', value: shortDate(must) },
        { label: 'Margin', value: ok ? `${plural(diffDays(must, expiry), 'day')} to spare` : `${plural(diffDays(expiry, must), 'day')} short` },
        { label: 'Last date this passport meets the rule', value: shortDate(latest) },
        { label: 'Apply for a new one by', value: ok ? 'Not needed for this trip' : apply < today ? 'Now, and ask about urgent service' : shortDate(apply) },
      ],
      notes: expiry < today ? ['This passport has already expired.'] : [],
    };
  },
});
