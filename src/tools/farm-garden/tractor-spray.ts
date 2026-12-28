import { ceil } from '../../lib/farm-garden';
import { num } from '../../lib/format';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'tractor-spray',
  category: 'farm-garden',
  title: 'Sprayer calibration calculator',
  summary: 'Work out your boom sprayer’s litres per hectare from nozzle flow and speed, then how much product to put in each tank.',
  keywords: ['sprayer calibration calculator', 'litres per hectare sprayer', 'boom spray tank mix', 'nozzle flow rate calculator'],
  inputs: {
    flow: { type: 'number', label: 'Flow from one nozzle', default: 1.2, min: 0.01, max: 50, suffix: 'L a minute', help: 'Catch clean water from several nozzles for one minute and use the average.' },
    spacing: { type: 'number', label: 'Nozzle spacing', default: 50, min: 5, max: 1000, suffix: 'cm', help: 'For a single wide nozzle, use its spray width.' },
    speed: { type: 'number', label: 'Ground speed', default: 8, min: 0.5, max: 40, suffix: 'km/h' },
    rate: { type: 'number', label: 'Product rate on the label', default: 2, min: 0, max: 100, suffix: 'L/ha' },
    tank: { type: 'number', label: 'Tank size', default: 600, min: 1, max: 20_000, suffix: 'L' },
    area: { type: 'number', label: 'Area to spray', default: 10, min: 0.01, max: 10_000, suffix: 'ha' },
  },
  how: [
    'Litres per hectare is 600 times nozzle flow in litres a minute, divided by speed in km/h times nozzle spacing in metres.',
    'Tank mix is the area one tank covers times the label rate. Time a measured 100 m in the paddock to check your speed, because tractor displays can be out when tyres slip.',
    'The product label is the law on rate, water volume, wind, buffer zones, protective gear and withholding periods. This tool does not check any of those.',
  ],
  run({ flow, spacing, speed, rate, tank, area }) {
    const perHa = 600 * flow / (speed * spacing / 100);
    if (rate >= perHa) throw new ToolError('The product rate is as much as the whole spray volume. Check the nozzle flow, speed and label rate.');
    const covers = tank / perHa;
    const total = perHa * area;
    return {
      results: [
        { label: 'Spray applied', value: `${num(perHa, 1)} L/ha` },
        { label: 'Product per full tank', value: `${num(covers * rate)} L` },
        { label: 'Area per tank', value: `${num(covers)} ha` },
        { label: 'Total product', value: `${num(rate * area)} L` },
        { label: 'Total spray mix', value: `${num(total, 0)} L` },
        { label: 'Tanks to mix', value: num(ceil(total / tank)) },
        { label: 'Time to drive 100 m', value: `${num(360 / speed, 1)} seconds` },
      ],
    };
  },
});
