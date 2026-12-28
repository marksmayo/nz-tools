import { addDays, addMonths, longDate } from '../../lib/dates';
import { TENANCY } from '../../lib/renting';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'rent-increase-date',
  category: 'renting',
  title: 'Next allowed rent increase date',
  summary: "Find the earliest date rent can go up, using the 12 month gap and 60 days' written notice rules.",
  keywords: ['when can landlord increase rent nz', 'rent increase notice 60 days', 'rent increase 12 months rule', 'rent increase rules nz'],
  inputs: {
    last: { type: 'date', label: 'Tenancy start or last increase', default: '2026-03-01', help: 'Whichever is later. Use the day the last increase took effect.' },
    notice: { type: 'date', label: 'Day notice of the increase is received', default: 'today' },
  },
  how: [
    'Rent can go up no sooner than 12 months after the tenancy began or the last increase took effect, and only after at least 60 days of written notice. The later of the two dates applies.',
    'During a fixed term, rent can only rise if the agreement allows it. Boarding houses and increases agreed for major improvements follow other rules. Ask Tenancy Services if you are not sure.',
  ],
  sources: ['tenancy'],
  run({ last, notice }) {
    const anniversary = addMonths(last, 12);
    const noticed = addDays(notice, TENANCY.rentIncreaseNotice);
    const gapDecides = anniversary >= noticed;
    return {
      results: [
        { label: 'Earliest the new rent can start', value: longDate(gapDecides ? anniversary : noticed) },
        { label: 'What sets the date', value: gapDecides ? '12 months since the last change' : "60 days' notice" },
        { label: '12 months is up on', value: longDate(anniversary) },
        { label: "60 days' notice ends on", value: longDate(noticed) },
        { label: 'Notice needed by for the 12 month date', value: longDate(addDays(anniversary, -TENANCY.rentIncreaseNotice)) },
      ],
    };
  },
});
