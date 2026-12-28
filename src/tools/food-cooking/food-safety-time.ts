import { addDays, longDate } from '../../lib/dates';
import { defineTool } from '../../lib/types';

const FOODS = {
  leftovers: 'Cooked leftovers or takeaways', useBy: 'Packet with a use-by date', bestBefore: 'Packet with a best-before date',
} as const;
const MAX_DAYS = 2;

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
    'Bacteria grow fastest between 5°C and 60°C. If chilled or cooked food has been in that range for less than 2 hours you can put it back in the fridge. From 2 to 4 hours, eat it now and do not store it again. After 4 hours, throw it out. On a hot day be stricter.',
    'New Zealand Food Safety advises chilling leftovers within 2 hours and eating them within 2 days, or freezing them. Reheat leftovers until steaming hot, and only once.',
    'A use-by date is about safety, so do not eat food after it. A best-before date is about quality, and the food may still be fine after it if it was stored properly.',
  ],
  sources: ['mpi'],
  run({ food, date, now, hours }) {
    const last = food === 'leftovers' ? addDays(date, MAX_DAYS) : date;
    const late = now > last;
    const dateBad = late && food !== 'bestBefore';
    const verdict = hours > 4 ? 'Throw it out: too long out of the fridge'
      : dateBad ? (food === 'leftovers' ? 'Throw it out: more than 2 days old' : 'Do not eat it: past its use-by date')
        : hours >= 2 ? 'Eat it now, do not put it back in the fridge'
          : late ? 'Past its best but may be fine: check it first' : 'OK to eat or keep chilled';
    return {
      results: [
        { label: 'Verdict', value: verdict },
        { label: food === 'bestBefore' ? 'Best until' : 'Last day to eat it', value: longDate(last) },
        { label: 'Time out of the fridge', value: hours < 2 ? 'Under 2 hours: fine' : hours <= 4 ? '2 to 4 hours: eat now' : 'Over 4 hours: bin it' },
      ],
      notes: [
        'The hours rule is for food that needs chilling, such as meat, dairy, cooked rice and pasta. If in doubt, throw it out.',
        'Pregnant women, babies, older people and anyone with low immunity should be stricter. Call Healthline on 0800 611 116 if someone is unwell after eating.',
      ],
    };
  },
});
