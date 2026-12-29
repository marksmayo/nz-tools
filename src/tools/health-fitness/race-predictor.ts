import { checkPace, parseTime, duration, RACES } from '../../lib/health-fitness';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'race-predictor',
  category: 'health-fitness',
  title: 'Race time predictor',
  summary: 'Predict your 10 km, half marathon or marathon time from a parkrun or other recent race, using the Riegel formula.',
  keywords: ['race time predictor', 'parkrun to 10k time', 'half marathon predictor nz', 'riegel formula'],
  inputs: {
    from: { type: 'select', label: 'Recent race', options: RACES, default: '5' },
    time: { type: 'text', label: 'Your time', default: '28:00', help: 'Minutes:seconds, or hours:minutes:seconds.' },
    to: { type: 'select', label: 'Predict', options: RACES, default: '10' },
    fatigue: { type: 'number', label: 'Slow-down factor', default: 1.06, min: 1, max: 1.2, help: '1.06 is the usual value. Try 1.08 or more if you do little long training.' },
  },
  how: [
    'Riegel’s formula multiplies your time by the distance ratio raised to the power 1.06, which allows for slowing down over longer distances.',
    'It assumes you train for the longer race and run on a similar course in similar weather. Marathon predictions from a 5 km are usually too fast. Hills, wind and trail ground all add time.',
  ],
  run({ from, time, to, fatigue }) {
    const known = parseTime(time);
    checkPace(known / Number(from));
    const predict = (km: number) => known * (km / Number(from)) ** fatigue;
    const goal = predict(Number(to));
    return {
      results: [
        { label: 'Predicted time', value: duration(goal) },
        { label: 'Pace to hold', value: `${duration(goal / Number(to))} per km` },
        { label: 'Your recent pace', value: `${duration(known / Number(from))} per km` },
      ],
      tables: [{ caption: 'Predictions for every distance', head: ['Race', 'Time', 'Pace per km'], rows: Object.entries(RACES).map(([km, name]) => [name, duration(predict(Number(km))), duration(predict(Number(km)) / Number(km))]) }],
    };
  },
});
