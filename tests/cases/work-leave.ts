import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'annual-leave-pay': [
    {
      in: { ordinary: '1200', gross: '70200', weeks: '52', leave: '2' },
      out: { 'Holiday pay before tax': '$2,700.00', 'Rate that applies': 'Average weekly earnings', 'Average weekly earnings': '$1,350.00', 'Gap between the two rates': '$150.00 a week' },
      why: '70,200 / 52 = 1,350, which beats 1,200; two weeks is 2,700.',
    },
    {
      in: { ordinary: '1100', gross: '26000', weeks: '26', leave: '0.2' },
      out: { 'Holiday pay before tax': '$220.00', 'Rate that applies': 'Ordinary weekly pay' },
      why: '26,000 / 26 = 1,000, below 1,100; one day of five is 1,100 x 0.2 = 220.',
    },
  ],
  'annual-leave-balance': [
    {
      in: { start: '2024-03-04', asAt: '2026-12-28', weeks: '4', days: '5', taken: '30' },
      out: { 'Entitled leave left': '10 days', 'Building up this year': '16.38 days', 'Both together': '26.38 days', 'Next entitlement': '20 days on Thursday, 4 March 2027' },
      why: 'Two full years x 20 days - 30 taken = 10. 299 days since 4 March 2026 / 365 x 20 = 16.38.',
    },
    {
      in: { start: '2026-06-01', asAt: '2026-12-01', weeks: '4', days: '5', taken: '3' },
      out: { 'Entitled leave left': '-3 days', 'Building up this year': '10.03 days', 'Both together': '7.03 days' },
      why: 'No full year yet, so 3 days taken are in advance; 183 / 365 x 20 = 10.03.',
    },
    {
      in: { start: '2026-06-01', asAt: '2026-05-01' },
      error: 'on or after the day you started',
      why: 'The balance date is before the job started.',
    },
  ],
  'eight-percent-holiday-pay': [
    {
      in: { gross: '800', includes: 'no' },
      out: { 'Holiday pay (8%)': '$64.00', 'Pay without holiday pay': '$800.00', 'Total before tax': '$864.00', 'Leave payment under the 2028 rules': '$100.00' },
      why: '800 x 0.08 = 64; 800 x 0.125 = 100.',
    },
    {
      in: { gross: '27', includes: 'yes' },
      out: { 'Holiday pay (8%)': '$2.00', 'Pay without holiday pay': '$25.00', 'Total before tax': '$27.00' },
      why: '27 / 1.08 = 25, so 2 of it is holiday pay.',
    },
  ],
  'public-holiday-pay': [
    {
      in: { rate: '28', hours: '6', usual: '8', otherwise: 'true' },
      out: { 'Pay for the day before tax': '$252.00', 'Day in lieu': 'Yes, one whole day', 'Value of the day in lieu': '$224.00', 'Extra compared with a normal day': '$252.00' },
      why: '28 x 1.5 x 6 = 252, plus a day off worth 28 x 8 = 224; a normal day pays 224, so 252 more.',
    },
    {
      in: { rate: '28', hours: '0', usual: '8', otherwise: 'true' },
      out: { 'Pay for the day before tax': '$224.00', 'Day in lieu': 'No', 'Extra compared with a normal day': '$0.00' },
      why: 'A usual day not worked is paid as normal: 28 x 8 = 224.',
    },
    {
      in: { rate: '30', hours: '5', usual: '8', otherwise: 'false' },
      out: { 'Pay for the day before tax': '$225.00', 'Day in lieu': 'No', 'Value of the day in lieu': '$0.00' },
      why: 'Not a usual day: time and a half only, 30 x 1.5 x 5 = 225.',
    },
    {
      in: { rate: '30', hours: '0', usual: '8', otherwise: 'false' },
      out: { 'Pay for the day before tax': '$0.00' },
      why: 'Not a usual work day and not worked, so nothing is owed.',
    },
  ],
  'sick-leave-balance': [
    {
      in: { start: '2024-02-05', asAt: '2026-12-28', carried: '4', used: '3' },
      out: { 'Sick leave available': '11 days', 'Next 10 days arrive': 'Thursday, 5 August 2027', 'Balance after that, if none is used': '20 days', 'Days that would be lost': '1 day' },
      why: '10 + 4 - 3 = 11. First 10 came on 5 August 2024, then each 5 August. Only 10 carry over, so 1 is lost.',
    },
    {
      in: { start: '2026-10-12', asAt: '2026-12-28', carried: '0', used: '0' },
      out: { 'Sick leave available': '0 days', 'Next 10 days arrive': 'Monday, 12 April 2027', 'Balance after that, if none is used': '10 days' },
      why: 'Under six months in the job; 12 October + 6 months = 12 April.',
    },
    {
      in: { start: '2026-01-10', asAt: '2026-12-28', carried: '2', used: '0' },
      error: 'Nothing can carry over',
      why: 'Only one lot of 10 days has arrived (10 July 2026), so nothing can have carried over.',
    },
    {
      in: { start: '2026-01-10', asAt: '2026-12-28', carried: '0', used: '12' },
      error: 'more days used than you had',
      why: '12 used is more than the first 10 days.',
    },
    {
      in: { start: '2026-01-10', asAt: '2025-12-28', carried: '0', used: '0' },
      error: 'on or after the day you started',
      why: 'The balance date is before the job started.',
    },
  ],
  'final-pay': [
    {
      in: { wages: '2400', since: '30000', ordinary: '1200', average: '1250', weeks: '2', lieu: '1', daily: '240', advance: '0' },
      out: { 'Final pay before tax': '$7,759.20', 'Wages owed': '$2,400.00', 'Untaken annual leave': '$2,500.00', 'Days in lieu': '$240.00', '8% since your anniversary': '$2,619.20' },
      why: 'Leave 2 x 1,250 = 2,500; 8% x (30,000 + 2,500 + 240) = 2,619.20; total 2,400 + 2,500 + 240 + 2,619.20.',
    },
    {
      in: { wages: '1000', since: '10000', ordinary: '1000', average: '900', weeks: '0', lieu: '0', daily: '200', advance: '5000' },
      out: { 'Final pay before tax': '$1,000.00', '8% since your anniversary': '$0.00' },
      why: '8% of 10,000 is 800, all used up by the 5,000 already paid in advance.',
    },
    {
      in: { wages: '5000', since: '4000' },
      error: 'cannot be lower',
      why: 'Wages owed are part of earnings since the anniversary.',
    },
  ],
  'notice-period-work': [
    {
      in: { given: '2027-03-02', amount: '4', unit: 'weeks', days: '1,2,3,4,5', region: 'national' },
      out: { 'Last shift': 'Tuesday, 30 March 2027', 'Notice ends': 'Tuesday, 30 March 2027', 'Shifts left after today': '18 days' },
      why: 'Tuesday 2 March + 28 days = Tuesday 30 March. 20 weekdays less Good Friday and Easter Monday = 18.',
    },
    {
      in: { given: '2027-03-02', amount: '4', unit: 'weeks', days: '1,2,3,4,5', region: 'southland' },
      out: { 'Last shift': 'Thursday, 25 March 2027', 'Notice ends': 'Tuesday, 30 March 2027', 'Shifts left after today': '17 days' },
      why: 'Southland Anniversary is Easter Tuesday, 30 March 2027, so the last shift falls back to Thursday 25 March.',
    },
    {
      in: { given: '2027-01-31', amount: '1', unit: 'months', days: '1,2,3,4,5', region: 'national' },
      out: { 'Last shift': 'Friday, 26 February 2027', 'Notice ends': 'Sunday, 28 February 2027', 'Shifts left after today': '19 days' },
      why: '31 January + 1 month is 28 February, a Sunday. 20 weekdays less Waitangi Day observed on 8 February = 19.',
    },
    {
      in: { given: '2027-03-24', amount: '5', unit: 'working', days: '1,2,3,4,5', region: 'national' },
      out: { 'Last shift': 'Friday, 2 April 2027', 'Notice ends': 'Friday, 2 April 2027', 'Shifts left after today': '5 days' },
      why: 'Working days: Thu 25, Tue 30, Wed 31 March, Thu 1, Fri 2 April; Easter is skipped.',
    },
    {
      in: { given: '2027-03-24', amount: '1', unit: 'weeks', days: '' },
      error: 'None of your usual work days',
      why: 'No work days ticked.',
    },
  ],
  'leave-stretch-planner': [
    {
      in: { year: '2027', budget: '4', region: 'national' },
      out: { 'Longest break': '12 days', 'First day off': '24 December 2027', 'Last day off': '4 January 2028', 'Days off for each leave day': '3' },
      why: 'Brute force over every start date in 2027 with the published holiday list. 24 December 2027 to 4 January 2028 is 12 days with 4 worked.',
    },
    {
      in: { year: '2027', budget: '1', region: 'national' },
      out: { 'Longest break': '5 days', 'First day off': '1 January 2027', 'Last day off': '5 January 2027', 'Days off for each leave day': '5' },
      why: 'One day of leave joined to the longest run of days off, checked by brute force on the 2027 calendar. 1 January 2027 to 5 January 2027 is 5 days with 1 worked.',
    },
  ],
  'minimum-wage-check': [
    {
      in: { pay: '58000', period: 'year', hours: '48', type: 'adult' },
      out: { 'Real hourly rate': '$23.24', Verdict: 'Below the minimum wage', 'Minimum that applies': '$23.95', 'Shortfall a week': '$34.22', 'Weekly pay needed for these hours': '$1,149.60' },
      why: '58,000 / 52 / 48 = 23.24. 48 x 23.95 = 1,149.60, against 1,115.38 paid.',
    },
    {
      in: { pay: '19.16', period: 'hour', hours: '30', type: 'startingOut' },
      out: { 'Real hourly rate': '$19.16', Verdict: 'Meets the minimum wage', 'Shortfall a week': '$0.00' },
      why: '19.16 is exactly the starting-out rate.',
    },
    {
      in: { pay: '1916', period: 'fortnight', hours: '40', type: 'adult' },
      out: { 'Real hourly rate': '$23.95', Verdict: 'Meets the minimum wage' },
      why: '1,916 / 80 hours = 23.95.',
    },
  ],
  'minimum-wage-annual': [
    {
      in: { type: 'adult', hours: '40', weeks: '52', kiwisaver: 'false' },
      out: { 'A year before tax': '$49,816', 'A year in the hand': '$41,318', 'A paid week before tax': '$958.00', 'A paid week in the hand': '$794.59', 'Tax and ACC levy': '$8,498' },
      why: '23.95 x 2,080 = 49,816. Tax 1,638 + 34,216 x 17.5% = 7,625.80, ACC 871.78, net 41,318.42.',
    },
    {
      in: { type: 'training', hours: '20', weeks: '26', kiwisaver: 'true' },
      out: { 'A year before tax': '$9,963', 'A year in the hand': '$8,394', 'A paid week before tax': '$383.20' },
      why: '19.16 x 520 = 9,963.20, taxed at 10.5% + 1.75% + 3.5% = 15.75%, leaves 8,394.',
    },
  ],
  'living-wage-gap': [
    {
      in: { rate: '25.9', living: '29.9', hours: '40' },
      out: { 'Gap an hour': '$4.00', 'Pay rise needed': '15.4%', 'Gap a year before tax': '$8,320', 'Gap a year after tax': '$5,678' },
      why: '4 / 25.9 = 15.4%; 4 x 2,080 = 8,320; net pay on 62,192 less net pay on 53,872, nearly all taxed at 30% + 1.75%.',
    },
    {
      in: { rate: '35', living: '29.9', hours: '30' },
      out: { 'Gap an hour': '$0.00', 'Pay rise needed': '0%', 'Gap a year after tax': '$0' },
      why: '35 is already above 29.90.',
    },
  ],
  'hours-worked': [
    {
      in: { shifts: 'Mon 08:30-17:00 30\nTue 08:30-17:00 30\nWed 09:00-15:15 30\nFri 22:00-06:00 30', rate: '28' },
      out: { 'Total hours': '29 h 15 min', 'Decimal hours': '29.25', 'Gross pay': '$819.00', 'Average shift': '7 h 19 min', Shifts: '4 shifts' },
      why: '8 + 8 + 5.75 + 7.5 (overnight) = 29.25 hours x 28 = 819.',
    },
    {
      in: { shifts: 'Sat 9:00 to 12:30', rate: '0' },
      out: { 'Total hours': '3 h 30 min', 'Decimal hours': '3.5', 'Gross pay': '$0.00', Shifts: '1 shift' },
      why: '9:00 to 12:30 with no break is 3.5 hours.',
    },
    {
      in: { shifts: 'Mon all day' },
      error: 'Could not read "Mon all day"',
      why: 'No times on the line.',
    },
    {
      in: { shifts: 'Mon 09:00-10:00 90' },
      error: 'break is longer than the shift',
      why: 'A 90 minute break does not fit in one hour.',
    },
    {
      in: { shifts: 'Mon 08:30-12:00, 13:00-17:00' },
      error: 'split shift on its own line',
      why: 'Counting only one half would underpay by 3.5 hours.',
    },
    {
      in: { shifts: '2026-12-01 08:30-12:00\n2026-12-01 13:00-17:00', rate: '28' },
      out: { 'Total hours': '7 h 30 min', 'Gross pay': '$210.00' },
      why: 'The same split shift on two lines: 3.5 + 4 = 7.5 hours x 28.',
    },
    {
      in: { shifts: 'Mon 09:00-05:30' },
      out: { 'Total hours': '20 h 30 min' },
      note: '5:30 in the afternoon is 17:30',
      why: '05:30 is before 09:00, so it is read as the next morning: 24 - 3.5 = 20.5 hours.',
    },
  ],
  'shift-pay': [
    {
      in: { rate: '30', ordinary: '24', evening: '4', eveningExtra: '20', night: '8', nightExtra: '25', weekend: '8', weekendExtra: '50' },
      out: { 'Pay for the week before tax': '$1,524.00', 'Extra from loadings': '$204.00', 'Average hourly rate': '$34.64', 'Total hours': '44' },
      why: '720 + 4 x 36 + 8 x 37.50 + 8 x 45 = 1,524; 44 x 30 = 1,320; 1,524 / 44 = 34.64.',
    },
    {
      in: { ordinary: '0', evening: '0', night: '0', weekend: '0' },
      error: 'Enter some hours',
      why: 'No hours at all.',
    },
    {
      in: { ordinary: '100', evening: '40', night: '20', weekend: '10' },
      error: 'more hours than there are in a week',
      why: '170 hours is more than 168.',
    },
  ],
  'rest-breaks': [
    {
      in: { start: '08:00', hours: '8' },
      out: { 'Paid 10 minute rest breaks': '2', 'Unpaid 30 minute meal breaks': '1', 'Paid time': '7 h 30 min', 'Shift ends': '4:00 pm' },
      why: 'Over 6 and up to 8 hours: two rest breaks and one meal break; 8 h less 30 min.',
    },
    {
      in: { start: '09:00', hours: '3' },
      out: { 'Paid 10 minute rest breaks': '1', 'Unpaid 30 minute meal breaks': '0', 'Paid time': '3 h', 'Shift ends': '12:00 pm' },
      why: '2 to 4 hours: one paid rest break.',
    },
    {
      in: { start: '09:00', hours: '5' },
      out: { 'Paid 10 minute rest breaks': '1', 'Unpaid 30 minute meal breaks': '1', 'Paid time': '4 h 30 min', 'Shift ends': '2:00 pm' },
      why: 'Over 4 and up to 6 hours: one of each.',
    },
    {
      in: { start: '09:00', hours: '1.5' },
      out: { 'Paid 10 minute rest breaks': '0', 'Unpaid 30 minute meal breaks': '0', 'Paid time': '1 h 30 min', 'Shift ends': '10:30 am' },
      why: 'Under 2 hours there is no set break.',
    },
    {
      in: { start: '18:00', hours: '12' },
      out: { 'Paid 10 minute rest breaks': '3', 'Unpaid 30 minute meal breaks': '1', 'Paid time': '11 h 30 min', 'Shift ends': '6:00 am' },
      why: '8 hours gives two rests and a meal, and the next 4 hours add one more rest.',
    },
  ],
  'redundancy-pay': [
    {
      in: { salary: '78000', years: '5.5', first: '4', later: '2', prorata: 'true', cap: '26' },
      out: { 'Redundancy pay in the hand': '$13,065.00', 'Redundancy pay before tax': '$19,500.00', 'Weeks of pay': '13', 'Lump sum tax': '$6,435.00 (33%)', 'Tax due if you earn a full year of pay too': '$6,432.00' },
      why: '4 + 4.5 x 2 = 13 weeks x 1,500 = 19,500. 97,500 is in the 33% band: 6,435. Banded: 100 x 30% + 19,400 x 33% = 6,432.',
    },
    {
      in: { salary: '78000', years: '5.5', first: '4', later: '2', prorata: 'false', cap: '10' },
      out: { 'Redundancy pay in the hand': '$10,050.00', 'Redundancy pay before tax': '$15,000.00', 'Weeks of pay': '10' },
      why: '5 whole years is 4 + 8 = 12 weeks, capped at 10 x 1,500 = 15,000; less 33%.',
    },
  ],
  'trial-period-end': [
    {
      in: { start: '2026-11-02', length: '90', notice: '7', asAt: '2026-12-28' },
      out: { 'Last day of the trial': 'Saturday, 30 January 2027', Progress: 'Day 57 of 90', 'Latest finish if notice is given that day': 'Saturday, 6 February 2027', 'Days left to run': '33 days' },
      why: '29 days in November + 31 in December + 30 in January = 90, so 30 January 2027. 28 December is day 29 + 28 = 57.',
    },
    {
      in: { start: '2026-11-02', length: '60', notice: '0', asAt: '2026-10-01' },
      out: { 'Last day of the trial': 'Thursday, 31 December 2026', Progress: 'Not started yet', 'Days left to run': '60 days' },
      why: '29 days in November + 31 in December = 60.',
    },
    {
      in: { start: '2026-01-05', length: '90', notice: '7', asAt: '2026-12-28' },
      out: { Progress: 'Trial finished', 'Days left to run': '0 days' },
      why: '90 days from 5 January is 4 April 2026, long past.',
    },
  ],
  'acc-weekly-compensation': [
    {
      in: { earnings: '1400', weeks: '6', where: 'other', cap: '2466.2' },
      out: { 'ACC payment a week before tax': '$1,120.00', 'ACC payment a week after tax': '$914.01', 'First week from your employer': '$0.00', 'Total while off work': '$5,600.00', 'Pay you miss out on': '$2,800.00' },
      why: '80% of 1,400 = 1,120 for 5 weeks = 5,600 of 8,400. Net of 58,240 a year: tax 9,692.50, ACC 1,019.20.',
    },
    {
      in: { earnings: '4000', weeks: '2', where: 'work', cap: '2466.2' },
      out: { 'ACC payment a week before tax': '$2,466.20', 'First week from your employer': '$3,200.00', 'Total while off work': '$5,666.20', 'Pay you miss out on': '$2,333.80' },
      why: '80% is 3,200: the employer pays that in week 1, ACC is capped at 2,466.20 in week 2; 8,000 - 5,666.20 = 2,333.80.',
    },
  ],
  'commute-cost': [
    {
      in: { km: '18', perKm: '0.35', parking: '12', carMinutes: '35', fare: '4.5', busMinutes: '50', days: '4', weeks: '46' },
      out: { 'Cheaper option': 'Public transport, by $2,870 a year', 'Driving a year': '$4,526', 'Public transport a year': '$1,656', 'Hours driving a year': '215', 'Hours on public transport a year': '307' },
      why: '184 trips: (36 x 0.35 + 12) x 184 = 4,526.40; 9 x 184 = 1,656. 70 min x 184 = 214.7 h.',
    },
    {
      in: { km: '5', perKm: '0.35', parking: '0', carMinutes: '35', fare: '4.5', busMinutes: '50', days: '4', weeks: '46' },
      out: { 'Cheaper option': 'Driving, by $1,012 a year', 'Driving a year': '$644' },
      why: '10 x 0.35 x 184 = 644 against 1,656.',
    },
    {
      in: { km: '0', perKm: '0.35', parking: '0', carMinutes: '35', fare: '0', busMinutes: '50', days: '4', weeks: '46' },
      out: { 'Cheaper option': 'Both cost the same' },
      why: 'Walking distance, free either way.',
    },
  ],
  'working-from-home-savings': [
    {
      in: { days: '2', weeks: '46', commute: '18', food: '10', time: '70', watts: '900', hours: '8', price: '35' },
      out: { 'Better off a year': '$2,344', 'Commute and food saved': '$2,576', 'Extra power': '$232', 'Hours back a year': '107', 'Net gain each day at home': '$25.48' },
      why: '92 days x 28 = 2,576; 7.2 kWh x 0.35 = 2.52 a day = 231.84; 28 - 2.52 = 25.48.',
    },
    {
      in: { days: '1', weeks: '10', commute: '0', food: '0', time: '0', watts: '1000', hours: '10', price: '30' },
      out: { 'Better off a year': '-$30', 'Extra power': '$30', 'Net gain each day at home': '-$3.00' },
      why: 'Nothing saved and 10 kWh x 0.30 = 3 a day for 10 days.',
    },
  ],
  'casual-vs-permanent': [
    {
      in: { permanent: '30', casual: '33', includes: 'no', hours: '40', leave: '4', sick: '5' },
      out: { 'Break-even casual rate, before the 8%': '$32.39', 'Permanent pay for each hour worked': '$34.98', 'Casual pay for each hour worked': '$35.64', 'Casual compared with permanent': '$1,182 a year more', 'Days worked a year': '223' },
      why: '260 - 20 - 12 - 5 = 223 days = 1,784 h. 62,400 / 1,784 = 34.98; 33 x 1.08 = 35.64, or 63,581.76 a year.',
    },
    {
      in: { permanent: '30', casual: '33', includes: 'yes', hours: '40', leave: '4', sick: '5' },
      out: { 'Casual pay for each hour worked': '$33.00', 'Casual compared with permanent': '$3,528 a year less' },
      why: '33 x 1,784 = 58,872 against 62,400.',
    },
  ],
  'contractor-vs-employee': [
    {
      in: { salary: '95000', kiwisaver: '3.5', perks: '0', costs: '4000', levy: '0.77', leave: '4', sick: '5', gap: '3' },
      out: { 'Matching day rate, plus GST': '$495.59', 'Matching hourly rate, plus GST': '$61.95', 'Amount to bill a year': '$103,082', 'Billable days a year': '208', 'What the job is worth': '$98,325' },
      why: '95,000 x 1.035 = 98,325; levy 757.10; + 4,000 = 103,082.10 over 260 - 35 - 12 - 5 = 208 days.',
    },
    {
      in: { salary: '95000', kiwisaver: '3.5', perks: '0', costs: '4000', levy: '0.77', leave: '4', sick: '5', gap: '52' },
      error: 'no billable days left',
      why: 'A year of gaps leaves nothing to bill.',
    },
    {
      in: { salary: '200000', kiwisaver: '0', perks: '0', costs: '0', levy: '1', leave: '0', sick: '0', gap: '0' },
      out: { 'Matching day rate, plus GST': '$812.77', 'Amount to bill a year': '$201,566' },
      why: 'Levy stops at 156,641 x 1% = 1,566.41; 201,566.41 over 248 days.',
    },
  ],
  'working-days-between': [
    {
      in: { from: '2027-01-01', to: '2027-03-31', region: 'auckland', first: 'true', summer: 'false' },
      out: { 'Working days': '58 days', 'Calendar days': '90 days', 'Weekend days': '26 days', 'Public holidays on weekdays': '6 days', 'Summer period days left out': '0 days' },
      why: '90 days less 26 weekend days less 1 and 4 January, 1 and 8 February, 26 and 29 March = 58.',
    },
    {
      in: { from: '2026-12-24', to: '2027-01-18', region: 'national', first: 'false', summer: 'true' },
      out: { 'Working days': '1 day', 'Calendar days': '25 days', 'Weekend days': '8 days', 'Public holidays on weekdays': '4 days', 'Summer period days left out': '12 days' },
      why: 'Only Monday 18 January counts. 25 days less 8 weekend days, 4 holidays (25, 28 December, 1, 4 January) and 12 other weekdays.',
    },
    {
      in: { from: '2027-05-03', to: '2027-05-07', region: 'national' },
      out: { 'Working days': '5 days', 'Public holidays on weekdays': '0 days' },
      why: 'A plain Monday to Friday week with no holidays.',
    },
    {
      in: { from: '2027-05-07', to: '2027-05-03' },
      error: 'on or after the first date',
      why: 'The dates are the wrong way round.',
    },
    {
      in: { from: '2035-12-01', to: '2036-01-10' },
      error: '2022 to 2035',
      why: '2036 is past the set Matariki dates.',
    },
    {
      in: { from: '2021-12-01', to: '2022-01-10' },
      error: '2022 to 2035',
      why: '2021 is before Matariki was a holiday.',
    },
  ],
  'staff-turnover-cost': [
    {
      in: { salary: '78000', hiring: '3000', hours: '60', hourly: '50', vacant: '6', cover: '400', ramp: '12', output: '60', leavers: '2' },
      out: { 'Cost of one person leaving': '$15,600', 'Share of the salary': '20%', 'Cost a year': '$31,200', 'Saved by keeping one more person in ten': '$3,120' },
      why: '3,000 + 3,000 + 2,400 + 12 x 1,500 x 40% (7,200) = 15,600, which is 20% of 78,000.',
    },
    {
      in: { salary: '78000', hiring: '0', hours: '0', hourly: '50', vacant: '0', cover: '400', ramp: '4', output: '50', leavers: '1' },
      out: { 'Cost of one person leaving': '$3,000', 'Share of the salary': '3.8%' },
      why: '4 weeks x 1,500 x 50% = 3,000; / 78,000 = 3.8%.',
    },
  ],
  'employee-true-cost': [
    {
      in: { rate: '32', hours: '40', kiwisaver: '3.5', levy: '0.77', leave: '4', sick: '7', other: '3500' },
      out: { 'Total cost a year': '$72,902', 'Cost for each hour worked': '$41.23', 'On top of wages': '9.5%', Wages: '$66,560', 'Paid time not worked': '$9,984' },
      why: '66,560 + 2,329.60 + 512.51 + 3,500 = 72,902.11 over 221 days x 8 = 1,768 h. 39 of 260 days unpaid work = 15% of wages.',
    },
    {
      in: { rate: '100', hours: '40', kiwisaver: '0', levy: '1', leave: '4', sick: '0', other: '0' },
      out: { 'Total cost a year': '$209,566', 'On top of wages': '0.8%' },
      why: '208,000 + 1% of the 156,641 limit = 209,566.41.',
    },
  ],
  'flexi-roster-cycle': [
    {
      in: { pattern: 'fourFour', start: '2026-12-01', check: '2026-12-28' },
      out: { 'On that date': 'Working', 'Day of the cycle': '4 of 8', 'Next change': 'Off from Tuesday, 29 December 2026', 'Work days in the 28 days from then': '13 days' },
      why: '27 days on is 3 cycles and 3 days, so day 4, the last day on. Then 3 full cycles (12) and 4 more days: 1 + 12 = 13.',
    },
    {
      in: { pattern: 'custom', on: '5', off: '3', start: '2026-12-10', check: '2026-12-08' },
      out: { 'On that date': 'Off', 'Day of the cycle': '7 of 8', 'Next change': 'Working from Thursday, 10 December 2026', 'Work days in the 28 days from then': '17 days' },
      why: 'Two days before a cycle starts is day 7 of 8, a day off; work starts on the 10th.',
    },
    {
      in: { pattern: 'dayNight', start: '2026-12-01', check: '2026-12-02' },
      out: { 'On that date': 'Day shift', 'Next change': 'Night shift from Thursday, 3 December 2026', 'Work days in the 28 days from then': '15 days' },
      why: 'Day 2 is the last day shift, and nights start on day 3.',
    },
  ],
};
export default cases;
