import { clockDay, minutes } from '../../lib/dates';
import { weight } from '../../lib/food-cooking';
import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'hangi-planner',
  category: 'food-cooking',
  title: 'Hāngī planner',
  summary: 'Plan a hāngī for your whānau or fundraiser: meat, vegetables, stones and the time to light the fire and lay the food.',
  keywords: ['hangi for 50 people', 'how to plan a hangi', 'hangi quantities per person', 'hāngī cooking time'],
  inputs: {
    people: { type: 'number', label: 'People', default: 50, min: 5, max: 1_000, integer: true },
    meat: { type: 'number', label: 'Raw meat per person', default: 400, min: 100, max: 1_000, suffix: 'g', help: 'Estimate, with bone. Often a mix of chicken, pork and lamb or mutton.' },
    stones: { type: 'number', label: 'Stones or irons per kg of food', default: 1.5, min: 0.5, max: 5, suffix: 'kg', help: 'Estimate. Ask someone who has cooked with your stones.' },
    heat: { type: 'number', label: 'Hours to heat the stones', default: 3, min: 1, max: 8, suffix: 'hours', help: 'Estimate. Depends on the stones and the wood.' },
    cook: { type: 'number', label: 'Hours in the ground', default: 3, min: 2, max: 8, suffix: 'hours', help: 'Usually 3 to 4 hours, longer for a big pit.' },
    serve: { type: 'time', label: 'Serve at', default: '13:00' },
  },
  how: [
    'Vegetables are planned at 150 g each of potato and kūmara, 100 g of pumpkin, 75 g of cabbage and 80 g of stuffing per person. The timeline works back from serving, with 30 minutes to lay and cover the food and 30 minutes to lift and serve it.',
    'These amounts are starting points. Practice differs between hapū and whānau, so be guided by the people with the knowledge of your hāngī.',
  ],
  sources: ['mpi'],
  run({ people, meat, stones, heat, cook, serve }) {
    const VEG: [string, number][] = [['Meat, raw', meat], ['Potatoes', 150], ['Kūmara', 150], ['Pumpkin', 100], ['Cabbage', 75], ['Stuffing', 80]];
    const total = VEG.reduce((sum, [, g]) => sum + g, 0) * people;
    const lift = minutes(serve) - 30;
    const covered = lift - cook * 60;
    return {
      results: [
        { label: 'Meat to buy', value: weight(meat * people) },
        { label: 'Total food', value: weight(total) },
        { label: 'Stones or irons', value: `${num((total / 1000) * stones, 0)} kg` },
        { label: 'Light the fire at', value: clockDay(covered - 30 - heat * 60) },
        { label: 'Lay the food at', value: clockDay(covered - 30) },
        { label: 'Lift the hāngī at', value: clockDay(lift) },
      ],
      tables: [{ caption: 'Shopping list', head: ['Food', 'Each', 'Total'], rows: VEG.map(([name, g]) => [name, `${num(g)} g`, weight(g * people)]) }],
      notes: [
        'Use dense volcanic stones or clean, uncoated irons. Wet or river stones that hold water can explode when heated.',
        'Check for underground pipes and cables before you dig, and check fire restrictions and permits at checkitsalright.nz.',
        'Keep raw meat chilled until it goes in. Check that chicken and pork are cooked through (75°C in the centre) before you serve.',
      ],
    };
  },
});
