import type { Cases } from '../../src/lib/types';

const DUE = { from: 'period', date: '2027-01-01', cycle: '28' };
const cases: Cases = {
  'bmi-calculator': [
    { in: { age: '35', height: '200', weight: '88' }, out: { BMI: '22.0', Range: 'Healthy weight range', 'Weights in the 18.5 to 25 range': '74 to 100 kg' }, why: '88 / 2 squared = 22; 18.5 x 4 = 74 and 25 x 4 = 100.' },
    { in: { age: '70', height: '200', weight: '100' }, out: { BMI: '25.0', Range: 'Overweight range' }, why: '100 / 4 = 25, the first value above the healthy range.' },
    { in: { age: '40', height: '200', weight: '72' }, out: { BMI: '18.0', Range: 'Underweight' }, why: '72 / 4 = 18, under 18.5.' },
    { in: { age: '40', height: '200', weight: '120' }, out: { BMI: '30.0', Range: 'Obese range' }, why: '120 / 4 = 30.' },
    { in: { age: '17' }, error: 'Must be 18 or more', why: 'The ranges are for adults only.' },
    { in: { age: '40', height: '170', weight: '72.2' }, out: { BMI: '25.0', Range: 'Overweight range' }, why: '72.2 / 2.89 = 24.98, which is 25.0 to one decimal place.' },
  ],
  'calorie-needs': [
    { in: { sex: 'female', age: '30', height: '165', weight: '60', activity: 'moderate' }, out: { 'Energy used in a day': '8,562 kJ', 'In calories': '2,046 kcal', 'Used at rest': '5,524 kJ', 'Likely range': '7,706 to 9,418 kJ' }, why: '600 + 1031.25 - 150 - 161 = 1320.25 kcal; x 4.184 = 5523.9 at rest; x 1.55.' },
    { in: { sex: 'male', age: '40', height: '180', weight: '80', activity: 'low' }, out: { 'Energy used in a day': '8,686 kJ', 'In calories': '2,076 kcal', 'Used at rest': '7,238 kJ' }, why: '800 + 1125 - 200 + 5 = 1730 kcal; x 4.184 = 7238; x 1.2 = 8686.' },
  ],
  'standard-drinks': [
    { in: { volume: '330', abv: '5', count: '6' }, out: { 'Standard drinks': '7.8', 'In each one': '1.3', 'Pure alcohol': '78 g' }, why: '0.33 x 5 x 0.789 = 1.302 each, matching the 1.3 on a can; x 6 = 7.81.' },
    { in: { volume: '750', abv: '13', count: '1' }, out: { 'Standard drinks': '7.7', 'Pure alcohol': '77 g' }, why: 'A bottle of 13% wine is labelled 7.7: 0.75 x 13 x 0.789 = 7.69.' },
  ],
  'alcohol-guidelines': [
    { in: { sex: 'female', d1: '0', d2: '0', d3: '2', d4: '0', d5: '2', d6: '2', d7: '0' }, out: { Result: 'Within the low-risk advice', 'Standard drinks this week': '6', 'Most in one day': '2', 'Alcohol-free days': '4' }, why: '6 a week, 2 a day and four free days are inside 10, 2 and two.' },
    { in: { sex: 'male', d1: '2', d2: '2', d3: '2', d4: '2', d5: '3', d6: '6', d7: '0' }, out: { Result: 'Outside the advice on weekly total, daily amount, alcohol-free days', 'Standard drinks this week': '17', 'Most in one day': '6', 'Alcohol-free days': '1' }, why: '17 is over 15, 6 is over 3 and one free day is fewer than two.' },
    { in: { pregnant: 'true', d3: '0', d5: '1', d6: '0' }, out: { Result: 'Advice is not to drink' }, why: 'There is no known safe amount in pregnancy.' },
    { in: { pregnant: 'true', d3: '0', d5: '0', d6: '0' }, out: { Result: 'No alcohol, as advised', 'Alcohol-free days': '7' }, why: 'Nothing was drunk all week.' },
  ],
  'alcohol-clearance': [
    { in: { age: '30', drinks: '3' }, out: { 'Rough time to process': '3 to 6 hours', 'Can I drive after that?': 'This tool cannot tell you. Do not rely on it.', 'Pure alcohol': '30 g' }, why: 'One to two hours for each of 3 standard drinks; 10 g each.' },
    { in: { age: '19', drinks: '7.5' }, out: { 'Rough time to process': '7.5 to 15 hours', 'Pure alcohol': '75 g' }, why: '7.5 x 1 and 7.5 x 2 hours.' },
    { in: { age: '17', drinks: '1' }, error: 'Must be 18 or more', why: 'The tool is for adults only.' },
  ],
  'kilojoule-converter': [
    { in: { amount: '4184', unit: 'kj' }, out: { Calories: '1,000 kcal', 'Share of 8,700 kJ': '48.1%', Megajoules: '4.18 MJ' }, why: '4184 / 4.184 = 1000; 4184 / 8700 = 48.09%.' },
    { in: { amount: '250', unit: 'kcal' }, out: { Kilojoules: '1,046 kJ', 'Share of 8,700 kJ': '12%' }, why: '250 x 4.184 = 1046; / 8700 = 12.02%.' },
  ],
  'water-intake': [
    { in: { age: '35', weight: '70', rate: '30', exercise: '60', hot: 'false' }, out: { 'Fluids for the day': '2.6 L', 'Glasses of 250 ml': '10', 'Without exercise or heat': '2.1 L' }, why: '70 x 30 ml = 2.1 L + 0.5 for an hour = 2.6; x 4 = 10.4 glasses.' },
    { in: { age: '70', weight: '150', rate: '30', exercise: '0', hot: 'true' }, out: { 'Fluids for the day': '3.5 L', 'Glasses of 250 ml': '14', 'Without exercise or heat': '3 L' }, why: '4.5 L is held to 3 L, plus 0.5 for heat.' },
  ],
  'heart-rate-zones': [
    { in: { age: '40', resting: '60', formula: 'tanaka' }, out: { 'Easy zone (zone 2)': '132 to 144 bpm', 'Maximum heart rate': '180 bpm', 'Heart rate reserve': '120 bpm' }, why: '208 - 28 = 180; reserve 120; 60 + 72 = 132, 60 + 84 = 144.' },
    { in: { age: '50', resting: '70', formula: 'fox' }, out: { 'Easy zone (zone 2)': '130 to 140 bpm', 'Maximum heart rate': '170 bpm' }, why: '220 - 50 = 170; reserve 100; 70 + 60 and 70 + 70.' },
    { in: { resting: '50', formula: 'own', own: '200' }, out: { 'Easy zone (zone 2)': '140 to 155 bpm' }, why: 'Reserve 150; 50 + 90 = 140, 50 + 105 = 155.' },
  ],
  'running-pace': [
    { in: { find: 'pace', distance: '10', time: '50:00' }, out: { Pace: '5:00 per km', 'Finish time': '50:00', Distance: '10 km', Speed: '12 km/h', 'Pace per mile': '8:03' }, why: '3000 s / 10 = 300 s; 3600 / 300 = 12; 300 x 1.609344 = 482.8 s = 8:03.' },
    { in: { find: 'time', distance: '21.0975', pace: '6:00' }, out: { 'Finish time': '2:06:35', Speed: '10 km/h' }, why: '21.0975 x 360 = 7595.1 s = 2 h 6 min 35 s.' },
    { in: { find: 'distance', time: '1:00:00', pace: '7:30' }, out: { Distance: '8 km', Speed: '8 km/h' }, why: '3600 / 450 = 8 km.' },
    { in: { find: 'pace', distance: '10', time: '5:00' }, error: 'not one a person can', why: '30 seconds a km is 120 km/h.' },
    { in: { find: 'pace', distance: '0.05', time: '10:00' }, error: 'not one a person can', why: '600 s over 50 m is over 3 hours a km.' },
    { in: { time: 'half an hour' }, error: 'minutes:seconds', why: 'Words are not a time.' },
    { in: { time: '0:00' }, error: 'longer than zero', why: 'A race cannot take no time.' },
  ],
  'race-predictor': [
    { in: { from: '5', time: '25:00', to: '10', fatigue: '1.06' }, out: { 'Predicted time': '52:07', 'Pace to hold': '5:13 per km', 'Your recent pace': '5:00 per km' }, why: '1500 x 2^1.06 = 1500 x 2.08493 = 3127.4 s = 52:07; / 10 = 312.7 s.' },
    { in: { from: '10', time: '1:00:00', to: '42.195', fatigue: '1' }, out: { 'Predicted time': '4:13:10', 'Pace to hold': '6:00 per km' }, why: 'With no slowing, 42.195 x 360 = 15,190 s = 4:13:10.' },
    { in: { from: '21.0975', time: '1:45', to: '42.195' }, error: 'Write hours as 1:45:00', why: 'Read as 1 minute 45, that is 5 seconds a kilometre.' },
  ],
  'race-split-planner': [
    { in: { distance: '10', goal: '50:00', lap: '1', change: '0' }, out: { 'First split': '5:00', 'Average pace': '5:00 per km', 'First half': '25:00', 'Second half': '25:00', Splits: '10' }, why: 'Even pace: 3000 s over 10 km.' },
    { in: { distance: '5', goal: '19:30', lap: '0.4', change: '5' }, out: { 'First split': '1:36', 'Average pace': '3:54 per km', 'First half': '10:00', 'Second half': '9:30', Splits: '13' }, why: '1170 s split 600 and 570 (5% less); 600 / 2.5 x 0.4 = 96 s; 5 / 0.4 = 12.5, so 13.' },
    { in: { distance: '100', goal: '12:00:00', lap: '0.5' }, error: 'more than 120 splits', why: '100 / 0.5 = 200 splits.' },
    { in: { distance: '5', goal: '25:00', lap: '6' }, error: 'longer than the race', why: 'A 6 km split does not fit in 5 km.' },
    { in: { distance: '21.0975', goal: '1:45', lap: '1' }, error: 'Write hours as 1:45:00', why: 'Read as 1 minute 45, that is 5 seconds a kilometre.' },
  ],
  'calories-burned': [
    { in: { activity: 'cycle', minutes: '60', weight: '75', age: '35' }, out: { 'Energy used': '2,510 kJ', 'In calories': '600 kcal', 'Extra above resting': '2,197 kJ', Effort: 'Vigorous' }, why: '8 x 75 x 1 h = 600 kcal x 4.184 = 2510.4; 7 x 75 = 525 x 4.184 = 2196.6.' },
    { in: { activity: 'own', own: '4', minutes: '30', weight: '80', age: '70' }, out: { 'Energy used': '669 kJ', 'In calories': '160 kcal', Effort: 'Moderate' }, why: '4 x 80 x 0.5 = 160 kcal; x 4.184 = 669.4.' },
    { in: { activity: 'yoga', minutes: '60', weight: '60', age: '35' }, out: { 'In calories': '150 kcal', Effort: 'Light' }, why: '2.5 x 60 = 150, and under 3 METs is light.' },
  ],
  'walking-steps': [
    { in: { steps: '10000', method: 'height', height: '170', cadence: '100', goal: '5' }, out: { Distance: '7.04 km', 'Step length': '70.4 cm', 'Steps in a kilometre': '1,421', 'Walking time': '1 h 40 min', Speed: '4.2 km/h', 'Steps for your walk': '7,104' }, why: '1.7 x 0.414 = 0.7038 m; x 10,000 = 7038 m; 1000 / 0.7038 = 1420.9; 5000 / 0.7038 = 7104.3.' },
    { in: { steps: '6000', method: 'own', own: '75', cadence: '120', goal: '3' }, out: { Distance: '4.5 km', 'Walking time': '50 min', Speed: '5.4 km/h', 'Steps for your walk': '4,000' }, why: '6000 x 0.75 = 4500 m; 6000 / 120 = 50 min; 3000 / 0.75 = 4000.' },
  ],
  'body-fat': [
    { in: { age: '35', sex: 'male', height: '178', weight: '80', neck: '38', waist: '85' }, out: { 'Estimated body fat': '16.4%' }, why: 'Girth 47: 495 / (1.0324 - 0.19077 x log10 47 + 0.15456 x log10 178) - 450.' },
    { in: { age: '65', sex: 'female', height: '165', weight: '60', neck: '32', waist: '75', hip: '98' }, out: { 'Estimated body fat': '28.9%' }, why: 'Girth 141: 495 / (1.29579 - 0.35004 x log10 141 + 0.221 x log10 165) - 450.' },
    { in: { sex: 'male', neck: '45', waist: '44' }, error: 'larger than your neck', why: 'A waist smaller than the neck has no logarithm.' },
    { in: { sex: 'male', height: '180', neck: '40', waist: '60' }, error: 'outside the range', why: 'Girth 20: 495 / (1.0324 - 0.2482 + 0.3486) - 450 = -13%, impossible.' },
    { in: { sex: 'female', height: '150', neck: '30', waist: '200', hip: '200' }, error: 'outside the range', why: 'Girth 370: 495 / (1.29579 - 0.8991 + 0.4809) - 450 = 114%, impossible.' },
    { in: { sex: 'male', height: '180', neck: '40', waist: '72.5', weight: '70' }, out: { 'Likely range': '0 to 7%' }, why: 'The estimate is about 3%, and 4 points either side cannot go below 0.' },
  ],
  'waist-height': [
    { in: { height: '170', waist: '80' }, out: { 'Waist to height ratio': '0.47', 'What it suggests': 'No increased risk', 'Half your height': '85 cm' }, why: '80 / 170 = 0.4706.' },
    { in: { height: '160', waist: '80' }, out: { 'Waist to height ratio': '0.50', 'What it suggests': 'Increased health risk' }, why: '80 / 160 = 0.5, the start of the increased band.' },
    { in: { height: '160', waist: '104' }, out: { 'Waist to height ratio': '0.65', 'What it suggests': 'Higher health risk' }, why: '104 / 160 = 0.65.' },
    { in: { height: '200', waist: '70' }, out: { 'Waist to height ratio': '0.35', 'What it suggests': 'Below the usual range' }, why: '70 / 200 = 0.35.' },
  ],
  'one-rep-max': [
    { in: { weight: '100', reps: '5' }, out: { 'Estimated one rep max': '114.6 kg', Epley: '116.7 kg', Brzycki: '112.5 kg' }, why: '100 x (1 + 5/30) = 116.67; 3600 / 32 = 112.5; average 114.58.' },
    { in: { weight: '120', reps: '1' }, out: { 'Estimated one rep max': '120 kg', Epley: '120 kg', Brzycki: '120 kg' }, why: 'One rep is already the maximum.' },
  ],
  'protein-needs': [
    { in: { age: '30', weight: '80', goal: 'muscle', meals: '4' }, out: { 'Protein each day': '128 to 176 g', 'Per meal': '32 to 44 g', 'Grams per kg': '1.6 to 2.2 g' }, why: '80 x 1.6 = 128, 80 x 2.2 = 176; divided by 4.' },
    { in: { age: '70', weight: '60', goal: 'everyday', meals: '3' }, out: { 'Protein each day': '48 to 60 g', 'Per meal': '16 to 20 g' }, why: '60 x 0.8 = 48, 60 x 1 = 60; divided by 3.' },
    { in: { age: '70', weight: '70', goal: 'older', meals: '2' }, out: { 'Protein each day': '70 to 84 g', 'Per meal': '35 to 42 g' }, why: '70 x 1 and 70 x 1.2; halved.' },
  ],
  'macro-calculator': [
    { in: { energy: '8500', carbs: '50', protein: '20', fat: '30' }, out: { 'Carbohydrate a day': '250 g', 'Protein a day': '100 g', 'Fat a day': '69 g', 'Balanced range': 'All three are inside it' }, why: '4250 / 17 = 250; 1700 / 17 = 100; 2550 / 37 = 68.9.' },
    { in: { energy: '10000', carbs: '20', protein: '34', fat: '46' }, out: { 'Protein a day': '200 g', 'Balanced range': 'Outside it for carbohydrate and protein and fat' }, why: '3400 / 17 = 200; 20 is under 45, 34 over 25, 46 over 35.' },
    { in: { carbs: '50', protein: '20', fat: '20' }, error: 'Yours add to 90', why: '50 + 20 + 20 = 90, not 100.' },
    { in: { energy: '4000' }, error: 'Must be 6000 or more', why: 'Very low energy diets need medical care, so they are refused.' },
  ],
  'sleep-calculator': [
    { in: { mode: 'wake', time: '06:30', drift: '15', cycle: '90' }, out: { 'Go to bed at': '10:45 pm', 'Time asleep': '7 h 30 min', 'One more cycle': '9:15 pm', 'One fewer cycle': '12:15 am' }, why: '6:30 am less 7 h 45 min = 10:45 pm; 90 minutes either way.' },
    { in: { mode: 'bed', time: '22:00', drift: '20', cycle: '90' }, out: { 'Set your alarm for': '5:50 am', 'One more cycle': '7:20 am', 'One fewer cycle': '4:20 am' }, why: '10 pm plus 7 h 50 min = 5:50 am.' },
  ],
  'pregnancy-due-date': [
    { in: { ...DUE, now: '2027-03-01' }, out: { 'Estimated due date': 'Friday, 8 October 2027', 'How far along': '8 weeks, 3 days', Trimester: 'First', 'Conception about': 'Friday, 15 January 2027' }, why: 'Naegele: 1 January + 9 months + 7 days = 8 October. 31 + 28 = 59 days = 8 weeks 3 days.' },
    { in: { ...DUE, cycle: '35', now: '2027-07-09' }, out: { 'Estimated due date': 'Friday, 15 October 2027', 'How far along': '26 weeks, 0 days', Trimester: 'Second' }, why: 'A cycle 7 days longer moves it to 15 October; 9 July is 98 days before, so 280 - 98 = 182 days.' },
    { in: { from: 'conception', date: '2027-03-01', now: '2027-11-15' }, out: { 'Estimated due date': 'Monday, 22 November 2027', 'How far along': '39 weeks, 0 days', Trimester: 'Third' }, why: '1 March + 266 days (38 weeks) is a Monday, 22 November; a week before is 39 weeks.' },
    { in: { from: 'ivf5', date: '2027-03-01', now: '2027-03-01' }, out: { 'Estimated due date': 'Wednesday, 17 November 2027', 'How far along': '2 weeks, 5 days' }, why: '261 days from transfer; a 5 day embryo counts as 2 weeks 5 days.' },
    { in: { ...DUE, now: '2026-12-01' }, error: 'before the pregnancy starts', why: 'Progress date is earlier than the period.' },
    { in: { ...DUE, now: '2027-12-01' }, error: 'more than 44 weeks', why: '334 days is over 308.' },
    { in: { ...DUE, cycle: '35', now: '2027-01-05' }, out: { 'Estimated due date': 'Friday, 15 October 2027', 'How far along': '0 weeks, 0 days' }, why: 'With a 35 day cycle the count starts 7 days after the period, so day 4 is still week 0.' },
  ],
  'ovulation-calculator': [
    { in: { last: '2027-01-01', cycle: '28', luteal: '14' }, out: { 'Likely ovulation': 'Friday, 15 January 2027', 'Fertile days': '10 January 2027 to 15 January 2027', 'Next period': 'Friday, 29 January 2027' }, why: 'Day 1 + 14 = 15 January, five days before is the 10th, + 28 = the 29th.' },
    { in: { last: '2027-01-01', cycle: '40', luteal: '14' }, out: { 'Likely ovulation': 'Wednesday, 27 January 2027', 'Next period': 'Wednesday, 10 February 2027' }, why: '40 - 14 = 26 days on is 27 January; 40 days on is 10 February.' },
    { in: { last: '2027-01-01', cycle: '21', luteal: '14' }, out: { 'Likely ovulation': 'Friday, 8 January 2027' }, why: '21 - 14 = 7 days on.' },
  ],
  'caffeine-calculator': [
    { in: { first: '160', firstAt: '08:00', second: '80', secondAt: '18:00', bed: '23:00', half: '5' }, out: { 'Left at bedtime': '60 mg', 'Caffeine for the day': '240 mg', 'Daily guide': 'Under 400 mg', 'Left four hours after bedtime': '34 mg' }, why: '15 h is 3 half-lives: 160 / 8 = 20; 5 h is one: 80 / 2 = 40. 60 x 0.5^0.8 = 34.46.' },
    { in: { first: '200', firstAt: '12:00', second: '0', secondAt: '14:00', bed: '00:00', half: '6', pregnant: 'true' }, out: { 'Left at bedtime': '50 mg', 'Daily guide': 'At or over 200 mg' }, why: 'Noon to midnight is 12 h, two half-lives: 200 / 4 = 50; the pregnancy guide is under 200.' },
  ],
  'sugar-intake': [
    { in: { per100: '10', serve: '350', times: '1', energy: '8700' }, out: { 'Teaspoons a day': '8.8', 'Sugar a day': '35 g', 'Share of your energy': '6.8%', 'Against WHO advice': 'Between 5% and 10%', 'The 10% limit for you': '12.8 teaspoons' }, why: '35 g / 4 = 8.75; 595 / 8700 = 6.84%; 870 / 17 / 4 = 12.79.' },
    { in: { per100: '10', serve: '100', times: '1', energy: '8500' }, out: { 'Teaspoons a day': '2.5', 'Share of your energy': '2%', 'Against WHO advice': 'Under the 5% goal' }, why: '10 g x 17 = 170 kJ of 8500 = 2%.' },
    { in: { per100: '10', serve: '500', times: '2', energy: '8500' }, out: { 'Teaspoons a day': '25', 'Share of your energy': '20%', 'Against WHO advice': 'At or over the 10% limit' }, why: '100 g x 17 = 1700 of 8500 = 20%.' },
  ],
  'fat-loss-timeline': [
    { in: { height: '170', current: '85', goal: '80', change: '1500' }, out: { 'Rough time': '15 weeks', 'Change a week': '0.33 kg', 'Total change': '5 kg down' }, why: '10,500 kJ a week / 32,300 = 0.325 kg; 5 / 0.325 = 15.4.' },
    { in: { height: '180', current: '56', goal: '60', change: '1000' }, out: { 'Rough time': '18 weeks', 'Change a week': '0.22 kg', 'Total change': '4 kg up' }, why: '7000 / 32,300 = 0.2167; 4 / 0.2167 = 18.5. Goal BMI is 60 / 3.24 = 18.52.' },
    { in: { height: '170', current: '60', goal: '50' }, error: 'Choose 53.5 kg or more', why: '18.5 x 2.89 = 53.465, rounded up to 53.5.' },
    { in: { height: '170', current: '80', goal: '80' }, error: 'nothing to plan', why: 'No change is wanted.' },
    { in: { height: '170', current: '200', goal: '80', change: '500' }, error: 'more than five years', why: '120 x 32,300 / 3,500 = 1,107 weeks.' },
    { in: { change: '4000' }, error: 'Must be 2100 or less', why: 'Large daily cuts are refused.' },
  ],
  'swim-pace': [
    { in: { pool: '25', distance: '1000', time: '20:00', goal: '3000' }, out: { 'Pace per 100 m': '2:00', 'Lengths swum': '40', 'Time per length': '0:30', 'Predicted time': '1:00:00', 'Lengths for that distance': '120' }, why: '1200 s / 10 = 120 s; 1000 / 25 = 40; 1200 x 3 = an hour.' },
    { in: { pool: '33', distance: '1000', time: '25:00', goal: '500' }, out: { 'Pace per 100 m': '2:30', 'Lengths swum': '30', 'Time per length': '0:50', 'Predicted time': '12:30', 'Lengths for that distance': '15' }, why: 'Three lengths of 33.3 m make 100 m, so 30 lengths at 50 s.' },
    { in: { pool: 'own', own: '15', distance: '100', time: '2:00', goal: '200' }, out: { 'Lengths swum': '7', 'Time per length': '0:18' }, why: '100 / 15 = 6.67, so 7 lengths; 1.2 s a metre x 15 = 18 s.' },
    { in: { pool: '25', distance: '2800', time: '1:05', goal: '500' }, error: 'faster than any swimmer', why: '65 seconds for 2,800 m is 2.3 s per 100 m. The world record is over 40.' },
  ],
};
export default cases;
