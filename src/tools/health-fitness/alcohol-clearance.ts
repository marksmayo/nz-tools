import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'alcohol-clearance',
  category: 'health-fitness',
  title: 'Hours to process alcohol',
  summary: 'See roughly how many hours a body takes to work through a number of standard drinks. Not a guide to when you can drive.',
  keywords: ['how long does alcohol stay in your system', 'hours to process alcohol', 'how long to sober up', 'one standard drink per hour'],
  inputs: {
    age: { type: 'number', label: 'Age', default: 30, min: 18, max: 120, integer: true, suffix: 'years', help: 'Adults only. If you are under 20, the legal limit for driving is zero.' },
    drinks: { type: 'number', label: 'Standard drinks', default: 4, min: 0.1, max: 60, help: 'One standard drink is 10 g of alcohol. Most poured drinks are more than one.' },
  },
  how: [
    'A common rule of thumb is about one hour for each standard drink. Many people take much longer, so the slow figure allows two hours each. Both are rough estimates, counted from when you start your last drink.',
    'Speed depends on your liver, body size, sex, medicines, food and health. Coffee, water, sleep, a shower or food do not speed it up. You can still be over the limit, or impaired, the next morning.',
    'This tool cannot estimate your breath or blood alcohol and must never be used to decide whether to drive, work with machinery, or look after children.',
  ],
  sources: ['alcohol'],
  run({ age, drinks }) {
    return {
      results: [
        { label: 'Rough time to process', value: `${num(drinks, 1)} to ${num(drinks * 2, 1)} hours` },
        { label: 'Can I drive after that?', value: 'This tool cannot tell you. Do not rely on it.' },
        { label: 'Pure alcohol', value: `${num(drinks * 10, 0)} g` },
      ],
      notes: [
        'If you have been drinking, do not drive. Plan a sober driver, taxi, bus or a bed for the night, and allow for the morning after.',
        ...(age < 20 ? ['Drivers under 20 have a zero alcohol limit in New Zealand.'] : []),
        ...(drinks > 5 ? ['Call 111 if someone cannot be woken, is breathing slowly, or is cold, pale or blue. Put them on their side and stay with them.'] : []),
        'Worried about your drinking or someone else’s? Call the Alcohol Drug Helpline free on 0800 787 797.',
      ],
    };
  },
});
