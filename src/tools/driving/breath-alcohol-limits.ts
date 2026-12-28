import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

/** Adult limit, adult criminal level, and the level where under-20s go to court. */
const LEVELS = { breath: { low: 250, high: 400, youth: 150, unit: 'mcg a litre of breath' }, blood: { low: 50, high: 80, youth: 30, unit: 'mg per 100 ml of blood' } } as const;
const INFRINGEMENT = { status: 'Over the limit: infringement', result: '$200 fee', licence: '50 demerit points' };

export default defineTool({
  slug: 'breath-alcohol-limits',
  category: 'driving',
  title: 'Drink driving limits and penalties',
  summary: 'See how a breath or blood alcohol reading compares with New Zealand limits for your age, and the likely first-offence penalty.',
  keywords: ['drink driving limit nz', 'breath alcohol limit 250', 'drink driving penalties nz', 'under 20 alcohol limit'],
  inputs: {
    driver: { type: 'select', label: 'Driver', options: { adult: '20 or older', youth: 'Under 20', zero: 'Interlock or zero-alcohol licence' }, default: 'adult' },
    test: { type: 'select', label: 'Test', options: { breath: 'Breath', blood: 'Blood' }, default: 'breath' },
    reading: { type: 'number', label: 'Evidential reading', default: 260, min: 0, max: 3000, suffix: 'mcg (breath) or mg (blood)', help: 'From an official evidential test, not a home breathalyser or a guess.' },
  },
  how: [
    'Drivers 20 and over must not exceed 250 micrograms of alcohol per litre of breath or 50 milligrams per 100 ml of blood. Up to 400 or 80 is an infringement. Above that is a criminal charge.',
    'Drivers under 20 have a zero limit. Under 150 breath or 30 blood is an infringement, and from there it is a criminal charge. Interlock and zero-alcohol licence holders also have a zero limit.',
    'Penalties shown are maximums for a first or second offence from NZTA and Community Law. A judge decides the actual sentence.',
  ],
  sources: ['nzta-alcohol'],
  run({ driver, test, reading }) {
    const { low, high, youth, unit } = LEVELS[test];
    const limit = driver === 'adult' ? low : 0;
    const outcome = reading <= limit
      ? { status: 'Not over the legal limit', result: 'None for this reading', licence: 'No change' }
      : driver === 'zero'
        ? { status: 'Over the zero limit: court', result: 'Decided by the court', licence: 'Disqualification is likely' }
        : reading > high
          ? { status: 'Criminal charge', result: 'Up to 3 months in prison or a fine of up to $4,500', licence: 'Disqualified for at least 6 months' }
          : driver === 'adult' || reading < youth
            ? INFRINGEMENT
            : { status: 'Criminal charge', result: 'Up to 3 months in prison or a fine of up to $2,250', licence: 'Disqualified for at least 3 months, plus 50 demerit points' };
    return {
      results: [
        { label: 'What the reading means', value: outcome.status },
        { label: 'Penalty', value: outcome.result },
        { label: 'Effect on your licence', value: outcome.licence },
        { label: 'Your limit', value: `${num(limit)} ${unit}` },
        { label: 'Over by', value: `${num(Math.max(0, reading - limit))} ${test === 'breath' ? 'mcg' : 'mg'}` },
      ],
      notes: [
        'If you are drinking, do not drive. Being under the limit does not mean you are safe, and nobody can work out their own reading by counting drinks.',
        'General information, not legal advice. Repeat offences, refusing a test, drugs, crashes and commercial driving carry other penalties. Talk to a lawyer or Community Law if you are charged.',
      ],
    };
  },
});
