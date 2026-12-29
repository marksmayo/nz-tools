import { addDays, longDate } from '../../lib/dates';
import { defineTool } from '../../lib/types';

const FOODS = {
  leftovers: 'Leftovers or takeaways you will reheat', cold: 'Rice dishes, or leftovers eaten cold', ham: 'Cooked ham kept in a ham bag',
  useBy: 'Packet with a use-by date', bestBefore: 'Packet with a best-before date',
} as const;
/** Days in the fridge at home. source: mpi-leftovers */
const DAYS: Partial<Record<keyof typeof FOODS, number>> = { leftovers: 4, cold: 2, ham: 7 };

export default defineTool({
  slug: 'food-safety-time',
  category: 'food-cooking',
  title: 'Leftovers and use-by safety checker',
  summary: 'Is it still safe to eat? Check leftovers against the 2 hour and 4 hour rule, fridge days, and use-by or best-before dates.',
  keywords: ['how long do leftovers last in the fridge', '2 hour 4 hour rule', 'can i eat food past use by date nz', 'best before vs use by nz'],
  inputs: {
    food: { type: 'select', label: 'Food', options: FOODS, default: 'leftovers' },
    date: { type: 'date', label: 'Date cooked, or date on the packet', default: 'today' },
    now: { type: 'date', label: 'Date you want to eat it', default: 'today' },
    hours: { type: 'number', label: 'Hours out of the fridge in total', default: 1, min: 0, max: 72, suffix: 'hours', help: 'Add up all the time it has been between 5°C and 60°C, including the table and the car.' },
  },
  how: [
    'Bacteria grow fastest between 5°C and 60°C. If chilled or cooked food has been in that range for less than 2 hours you can put it back in the fridge. From 2 to 4 hours, eat it now or throw it out. After 4 hours, throw it out. On a hot day be stricter. The 2 to 4 hour step comes from guidance for food businesses.',
    'New Zealand Food Safety says to chill leftovers within 2 hours or throw them away. Eat leftovers you reheat within 4 days, and rice dishes and food eaten cold within 2 days. A ham kept in a ham bag and eaten cold lasts up to 7 days. Reheat until piping hot, over 75°C, and only once.',
    'A use-by date is about safety, so do not eat food after it. A best-before date is about quality, and the food may still be fine after it if it was stored properly.',
  ],
  sources: ['mpi-leftovers', 'mpi'],
  run({ food, date, now, hours }) {
    const keeps = DAYS[food];
    const last = addDays(date, keeps ?? 0);
    const late = now > last;
    const dateBad = late && food !== 'bestBefore';
    const verdict = hours > 4 ? 'Throw it out: too long out of the fridge'
      : dateBad ? (keeps ? `Throw it out: more than ${keeps} days old` : 'Do not eat it: past its use-by date')
        : hours >= 2 ? 'Eat it now or throw it out, do not keep it'
          : late ? 'Past its best but may be fine: check it first' : 'OK to eat or keep chilled';
    return {
      results: [
        { label: 'Verdict', value: verdict },
        { label: food === 'bestBefore' ? 'Best until' : 'Last day to eat it', value: hours > 4 ? 'Do not eat it' : hours >= 2 && !dateBad ? 'Now' : longDate(last) },
        { label: 'Time out of the fridge', value: hours < 2 ? 'Under 2 hours: fine' : hours <= 4 ? '2 to 4 hours: eat now' : 'Over 4 hours: bin it' },
      ],
      notes: [
        'The hours rule is for food that needs chilling, such as meat, dairy, cooked rice and pasta. If in doubt, throw it out.',
        'Pregnant women, babies, older people and anyone with low immunity should be stricter. Call Healthline on 0800 611 116 if someone is unwell after eating.',
      ],
    };
  },
});
