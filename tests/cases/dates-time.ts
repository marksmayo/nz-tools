import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'public-holidays': [
    {
      in: { year: '2027', region: 'auckland' },
      out: { 'Public holidays': '12', 'Moved from a weekend': '5', 'Falling on a Monday': '8', 'First after New Year': 'Monday, 1 February 2027', 'Longest gap between holidays': '122 days' },
      why: 'Published 2027 dates: 1 and 4 Jan, 1 Feb, 8 Feb, 26 and 29 Mar, 26 Apr, 7 Jun, 25 Jun, 25 Oct, 27 and 28 Dec. 25 June to 25 October is 122 days.',
    },
    {
      in: { year: '2028', region: 'none' },
      out: { 'Public holidays': '11', 'Moved from a weekend': '3', 'First after New Year': 'Monday, 7 February 2028', 'Longest gap between holidays': '101 days' },
      why: '1 and 2 January 2028 are a weekend and 6 February is a Sunday. Matariki 14 July to Labour Day 23 October is 101 days.',
    },
    { in: { year: '2022', region: 'southcanterbury' }, out: { 'Public holidays': '13' }, why: 'The usual 11 and South Canterbury Day, plus the one-off Queen Elizabeth II Memorial Day on 26 September.' },
  ],
  'next-public-holiday': [
    { in: { date: '2026-12-28', region: 'auckland' }, out: { 'Next public holiday': 'Boxing Day', Date: 'Monday, 28 December 2026', 'Time to go': 'It is today' }, why: '26 December 2026 is a Saturday, so the day off is Monday the 28th.' },
    { in: { date: '2027-06-08', region: 'none' }, out: { 'Next public holiday': 'Matariki', Date: 'Friday, 25 June 2027', 'Time to go': '17 days', 'Holidays left this year': '4' }, why: '25 - 8 = 17. Matariki, Labour Day, Christmas and Boxing Day remain.' },
    { in: { date: '2035-12-28', region: 'none' }, error: 'no more holidays in our list', why: 'Boxing Day 2035 is a Wednesday, the last holiday held.' },
    { in: { date: '2036-01-01', region: 'none' }, error: 'Use dates from 2022 to 2035', why: 'No Matariki date is set for 2036.' },
    { in: { date: '2021-06-01', region: 'none' }, error: 'Use dates from 2022 to 2035', why: 'Matariki was first a holiday in 2022.' },
  ],
  'anniversary-days': [
    { in: { region: 'canterbury', year: '2026' }, out: { 'Anniversary day': 'Friday, 13 November 2026', 'Makes a long weekend': 'Yes, Friday joins the weekend', 'The year after': 'Friday, 12 November 2027' }, why: 'Published Show Day 2026 is 13 November. In 2027 the first Tuesday is 2 November and the second Friday after it is the 12th.' },
    { in: { region: 'southland', year: '2027' }, out: { 'Anniversary day': 'Tuesday, 30 March 2027', 'Makes a long weekend': 'Yes, it adds a fifth day to Easter' }, why: 'Easter Sunday is 28 March 2027, so Easter Tuesday is the 30th.' },
    { in: { region: 'taranaki', year: '2027' }, out: { 'Anniversary day': 'Monday, 8 March 2027' }, why: 'Published date: second Monday in March 2027.' },
  ],
  'long-weekends': [
    {
      in: { year: '2027', region: 'none', leave: '1' },
      out: { 'Long weekends': '8', 'Longest without leave': '4 days from 1 January 2027', 'Best use of 1 leave day': "5 days off around New Year’s Day", 'Midweek holidays': '0' },
      why: 'New Year, Waitangi, Easter, ANZAC, King’s Birthday, Matariki, Labour and Christmas all touch a weekend. 1 to 4 January is Friday to Monday; one more day makes 5.',
    },
    {
      in: { year: '2025', region: 'none', leave: '3' },
      out: { 'Long weekends': '6', 'Longest without leave': '4 days from 18 April 2025', 'Best use of 3 leave days': '11 days off around Christmas Day', 'Midweek holidays': '2' },
      why: 'Leave on 29, 30 and 31 December joins Christmas Day (Thursday) to Sunday 4 January 2026: 11 days, one more than linking Easter to ANZAC Day. 1 and 2 January were Wednesday and Thursday, and 6 February a Thursday.',
    },
    {
      in: { year: '2025', region: 'auckland', leave: '0' },
      out: { 'Long weekends': '7', 'Longest without leave': '4 days from 18 April 2025', 'Best use of 0 leave days': '4 days off around Good Friday' },
      why: 'Auckland Anniversary (27 January) adds a 3 day weekend to the six national ones. Easter is the first 4 day break.',
    },
    {
      in: { year: '2026', region: 'auckland', leave: '3' },
      out: { 'Best use of 3 leave days': "11 days off around New Year’s Day" },
      why: 'Leave on 29, 30 and 31 December 2025 joins Thursday 25 December 2025 to Sunday 4 January 2026: 11 days. The end of 2026 gives 11 as well.',
    },
  ],
  'matariki-date': [
    { in: { year: '2027', today: '2027-01-15' }, out: { 'Matariki 2027': 'Friday, 25 June 2027', Countdown: '161 days to go', 'Next Matariki holiday': 'Friday, 25 June 2027' }, why: 'Date in the Act. 16 + 28 + 31 + 30 + 31 + 25 = 161 days.' },
    { in: { year: '2035', today: '2035-06-29' }, out: { Countdown: 'It is today' }, why: 'The Act sets 29 June 2035.' },
    { in: { year: '2022', today: '2036-01-01' }, out: { Countdown: '4,939 days ago', 'Next Matariki holiday': 'Not yet set after 2035' }, why: 'Python: 24 June 2022 to 1 January 2036 is 4,939 days.' },
  ],
  'easter-date': [
    { in: { year: '2027' }, out: { 'Easter Sunday': 'Sunday, 28 March 2027', 'Good Friday': 'Friday, 26 March 2027', 'Easter Monday': 'Monday, 29 March 2027', 'Shrove Tuesday (pancake day)': 'Tuesday, 9 February 2027', 'ANZAC Day': 'Not close to Easter' }, why: 'Published dates. 47 days before 28 March is 9 February.' },
    { in: { year: '2030' }, out: { 'Easter Sunday': 'Sunday, 21 April 2030', 'ANZAC Day': 'Within a week after Easter Monday' }, why: 'Easter Monday is 22 April, three days before ANZAC Day.' },
    { in: { year: '2038' }, out: { 'Easter Sunday': 'Sunday, 25 April 2038', 'ANZAC Day': 'Falls inside the Easter weekend' }, why: '2038 has the latest possible Easter, 25 April.' },
    { in: { year: '2011' }, out: { 'Easter Monday': 'Monday, 25 April 2011', 'ANZAC Day': 'Falls inside the Easter weekend' }, why: 'ANZAC Day was Easter Monday itself.' },
  ],
  'school-terms': [
    { in: { date: '2027-05-12' }, out: { 'On this date': 'Term 2, 2027', 'Week of term': '3', 'Term ends': 'Friday, 2 July 2027' }, why: 'Term 2 starts Tuesday 27 April (week of the 26th), so the week of 10 May is week 3.' },
    { in: { date: '2026-12-28' }, out: { 'On this date': 'School holidays', 'Week of term': 'Not in term', 'Next term starts': 'Wednesday, 3 February 2027', 'Next term': 'Term 1, 2027' }, why: 'Summer break. The latest Term 1 start is 3 February.' },
    { in: { date: '2027-02-01' }, out: { 'On this date': 'Depends on your school' }, why: 'Schools can start from 28 January to 3 February.' },
    { in: { date: '2027-06-07' }, out: { 'On this date': 'Term 2, 2027, but schools are closed that day', 'Week of term': '7' }, why: "King’s Birthday is Monday 7 June 2027, six weeks after 26 April." },
    { in: { date: '2027-03-30' }, out: { 'On this date': 'Term 1, 2027, but schools are closed that day' }, why: 'Schools close on Easter Tuesday, 30 March 2027.' },
    { in: { date: '2028-12-16' }, error: '22 December 2026 to 15 December 2028', why: 'Dates for 2029 are not held.' },
    { in: { date: '2026-11-01' }, error: '22 December 2026 to 15 December 2028', why: 'Dates for 2026 are not held.' },
  ],
  'school-holiday-countdown': [
    { in: { date: '2027-06-21', region: 'none' }, out: { 'Days until the holidays': '12 days', 'School days left this term': '9', 'Last day of term': 'Friday, 2 July 2027', 'School goes back': 'Monday, 19 July 2027', 'Break after that term': '16 days' }, why: 'Ten weekdays from 21 June to 2 July, less Matariki on 25 June. The Ministry lists the break as 3 to 18 July, 16 days.' },
    { in: { date: '2027-07-10' }, out: { 'Next term ends': 'Friday, 24 September 2027', 'Break after that term': '16 days', 'Days until school starts': '9 days', 'School days left this term': 'On holiday', 'School goes back': 'Monday, 19 July 2027' }, why: '19 - 10 = 9. The Ministry lists the next break as 25 September to 10 October, 16 days.' },
    { in: { date: '2028-12-01', region: 'none' }, out: { 'Days until the holidays': '15 days', 'School days left this term': '11', 'School goes back': 'Dates for 2029 not held', 'Break after that term': 'Not worked out' }, why: '1, 4 to 8 and 11 to 15 December are 11 weekdays. The break starts on the 16th.' },
    { in: { date: '2027-02-03', region: 'none' }, out: { 'School days left this term': '44' }, why: 'The published minimum for Term 1 2027 is 88 half-days, which is 44 days.' },
    { in: { date: '2027-03-15', region: 'taranaki' }, out: { 'School days left this term': '17' }, why: '20 weekdays from 15 March to 9 April, less Good Friday, Easter Monday and Easter Tuesday. Taranaki day (8 March) has passed.' },
    { in: { date: '2027-03-08', region: 'taranaki' }, out: { 'School days left this term': '21' }, why: '25 weekdays less Taranaki day on 8 March and the three Easter days.' },
  ],
  'daylight-saving': [
    { in: { year: '2027', place: 'wellington', date: '2027-01-15' }, out: { 'Clocks go back': 'Sunday, 4 April 2027', 'Clocks go forward': 'Sunday, 26 September 2027', 'Next change that year': '79 days away', 'Summer time that starts this year lasts': '27 weeks' }, why: 'First Sunday in April and last in September. 16 + 28 + 31 + 4 = 79. 26 September 2027 to 2 April 2028 is 189 days.' },
    { in: { year: '2026', place: 'auckland', date: '2026-12-28' }, out: { 'Clocks go back': 'Sunday, 5 April 2026', 'Clocks go forward': 'Sunday, 27 September 2026', 'Next change that year': 'Both have passed' }, why: 'Published 2026 dates are 5 April and 27 September.' },
  ],
  'days-between': [
    { in: { start: '2027-01-01', end: '2027-12-25', both: 'false' }, out: { Days: '358 days', 'Weeks and days': '51 weeks 1 day', 'Years, months and days': '0 years 11 months 24 days', Weekdays: '256', 'Weekend days': '102' }, why: 'Christmas is day 359 of the year, so 358 later. 51 x 7 = 357. Python counts 256 weekdays.' },
    { in: { start: '2027-03-01', end: '2024-02-29', both: 'true' }, out: { Days: '1,097 days', Weekdays: '783', 'From and to': 'Thursday, 29 February 2024 to Monday, 1 March 2027' }, why: 'Order does not matter. Python: 1,096 days apart, plus one for counting both ends.' },
    { in: { start: '0100-01-01', end: '2027-01-01' }, error: 'Enter a year from 1800 to 2200', why: 'A year like 0100 is a slip of the keyboard.' },
  ],
  'date-add': [
    { in: { date: '2027-01-01', way: 'after', amount: '90', unit: 'days' }, out: { Date: 'Thursday, 1 April 2027' }, why: '30 days left in January + 28 + 31 = 89, so day 90 is 1 April.' },
    { in: { date: '2027-03-31', way: 'before', amount: '6', unit: 'weeks' }, out: { Date: 'Wednesday, 17 February 2027', 'Days from the start date': '42 days' }, why: '42 days back: 31 to the end of February, then 11 more is the 17th.' },
    { in: { date: '2027-01-31', way: 'after', amount: '1', unit: 'months' }, out: { Date: 'Sunday, 28 February 2027' }, why: 'February has no 31st, so the last day is used.' },
    { in: { date: '2028-02-29', way: 'after', amount: '1', unit: 'years' }, out: { Date: 'Wednesday, 28 February 2029', 'Days from the start date': '365 days' }, why: '2029 is not a leap year.' },
    { in: { date: '2026-12-29', way: 'after', amount: '1500', unit: 'years' }, out: { Date: 'Wednesday, 29 December 3526' }, why: '2026 + 1,500 = 3526, a Wednesday in Python. The table below stops before the year 10000.' },
    { in: { date: '2026-12-29', way: 'after', amount: '9000', unit: 'years' }, error: 'a date we cannot show', why: 'The year 11026 does not fit a four digit year.' },
  ],
  'working-day-add': [
    { in: { date: '2027-01-11', days: '20', rule: 'standard', region: 'none' }, out: { Deadline: 'Tuesday, 9 February 2027', 'Calendar days': '29 days', 'Weekend days skipped': '8', 'Public holidays skipped': '1', 'Other summer close-down days skipped': '0' }, why: '12-15 Jan is 4, 18-22 is 9, 25-29 is 14, 1-5 Feb is 19. Monday 8 February is Waitangi Day observed, so day 20 is the 9th.' },
    { in: { date: '2027-12-20', days: '5', rule: 'oia', region: 'none' }, out: { Deadline: 'Monday, 17 January 2028', 'Public holidays skipped': '4', 'Other summer close-down days skipped': '11', 'Weekend days skipped': '8' }, why: '21 to 24 December is 4 days. Nothing counts from 25 December to 15 January, and the 16th is a Sunday.' },
    { in: { date: '2027-12-20', days: '5', rule: 'standard', region: 'none' }, out: { Deadline: 'Wednesday, 5 January 2028', 'Other summer close-down days skipped': '3' }, why: '21 to 24 December is 4 days. 29 to 31 December are excluded, and 3 and 4 January are the observed New Year holidays.' },
    { in: { date: '2027-12-17', days: '1', rule: 'resource', region: 'none' }, out: { Deadline: 'Tuesday, 11 January 2028' }, why: '20 December to 10 January is left out.' },
    { in: { date: '2027-01-29', days: '1', rule: 'business', region: 'auckland' }, out: { Deadline: 'Tuesday, 2 February 2027', 'Public holidays skipped': '1' }, why: 'Monday 1 February is Auckland Anniversary Day.' },
  ],
  'age-calculator': [
    { in: { birth: '1990-06-15', on: '2027-01-15' }, out: { Age: '36 years, 7 months, 0 days', 'Next birthday': 'Tuesday, 15 June 2027', 'Days until then': '151 days', Turning: '37', 'Total days': '13,363 days', 'Total weeks': '1,909 weeks' }, why: 'June 1990 to June 2026 is 36, then 7 months. Python: 13,363 days, / 7 = 1,909.' },
    { in: { birth: '2000-02-29', on: '2027-02-28' }, out: { Age: '27 years, 0 months, 0 days', 'Days until then': 'It is today', 'Born on': 'Tuesday, 29 February 2000' }, why: '2027 has no 29 February, so 28 February is used.' },
    { in: { birth: '2027-01-15', on: '2027-03-20' }, out: { Age: '0 years, 2 months, 5 days', 'Next birthday': 'Saturday, 15 January 2028', Turning: '1' }, why: '15 January to 15 March, then 5 days.' },
    { in: { birth: '2028-01-01', on: '2027-01-15' }, error: 'on or before the date you are checking', why: 'Not born yet.' },
  ],
  'day-of-week': [
    { in: { date: '1990-06-15' }, out: { Day: 'Friday', 'Day of the year': '166 of 365', 'Days left in the year': '199', 'Year gone': '45.5%', 'Leap year': 'No', 'Next on the same weekday': '15 June 2001' }, why: 'Python calendar: Friday, day 166. 166 / 365 = 45.48%. Next Friday 15 June is in 2001.' },
    { in: { date: '2024-02-29' }, out: { Day: 'Thursday', 'Day of the year': '60 of 366', 'Leap year': 'Yes', 'Next on the same weekday': '29 February 2052' }, why: '31 + 29 = 60. Leap days repeat their weekday every 28 years.' },
  ],
  'christmas-countdown': [
    { in: { date: '2027-10-01', payday: '2027-10-07', cycle: 'fortnight', budget: '1000' }, out: { 'Sleeps until Christmas': '85', 'Weeks and days': '12 weeks 1 day', 'Christmas falls on a': 'Saturday', 'Saturdays left': '12', 'Paydays left': '6', 'Save each payday': '$166.67' }, why: '30 + 30 + 25 = 85. Paydays 7 and 21 Oct, 4 and 18 Nov, 2 and 16 Dec. 1,000 / 6 = 166.67.' },
    { in: { date: '2027-12-26', payday: '2028-01-20', cycle: 'month', budget: '1000' }, out: { 'Sleeps until Christmas': '365', 'Christmas falls on a': 'Monday', 'Paydays left': '12', 'Save each payday': '$83.33' }, why: '2028 is a leap year, so 366 - 1 = 365. The 20th of every month is 12 paydays.' },
    { in: { date: '2027-12-25', payday: '2027-12-31', cycle: 'week' }, out: { 'Sleeps until Christmas': 'It is Christmas Day', 'Paydays left': '0', 'Save each payday': 'No paydays left' }, why: 'It is the day itself.' },
    { in: { date: '2027-10-01', payday: '2027-09-01' }, error: 'must be on or after', why: 'A next payday cannot be in the past.' },
  ],
  'week-number': [
    { in: { mode: 'date', date: '2027-01-01' }, out: { Week: 'Week 53 of 2026', Starts: 'Monday, 28 December 2026', Ends: 'Sunday, 3 January 2027', 'Weeks in that year': '53', 'ISO format': '2026-W53' }, why: 'Python isocalendar gives 2026, week 53.' },
    { in: { mode: 'week', year: '2027', week: '26' }, out: { Week: 'Week 26 of 2027', Starts: 'Monday, 28 June 2027', Ends: 'Sunday, 4 July 2027', 'Weeks in that year': '52' }, why: 'Week 1 starts 4 January 2027; 25 weeks later is 28 June.' },
    { in: { mode: 'week', year: '2027', week: '53' }, error: '2027 has only 52 weeks', why: '2027 starts on a Friday and is not a leap year.' },
  ],
  'financial-year': [
    { in: { date: '2027-01-15', end: 'm3' }, out: { 'Financial year': '2027 (1 April 2026 to 31 March 2027)', Quarter: 'Q4', 'Days left in the year': '75 days', 'Days left in the quarter': '75 days', 'Year gone': '79.5%', 'Days in this year': '365' }, why: '16 + 28 + 31 = 75 days left; 290 / 365 = 79.45%.' },
    { in: { date: '2027-08-15', end: 'm6' }, out: { 'Financial year': '2028 (1 July 2027 to 30 June 2028)', Quarter: 'Q1', 'Days left in the year': '320 days', 'Days left in the quarter': '46 days', 'Year gone': '12.6%' }, why: 'To 30 September is 16 + 30 = 46. 46 / 366 = 12.57%. Python gives 320 days.' },
  ],
  'time-duration': [
    { in: { start: '22:00', end: '06:30', rest: '30', times: '5' }, out: { Duration: '8 h', 'Decimal hours': '8.00 h', Minutes: '480', 'Before breaks': '8 h 30 min', Ends: 'The next day', 'Total for all repeats': '40 h (40.00 h)' }, why: '2 h to midnight + 6 h 30 = 8 h 30, less 30 min; x 5 = 40.' },
    { in: { start: '08:30', end: '17:00', rest: '0' }, out: { Duration: '8 h 30 min', 'Decimal hours': '8.50 h', Ends: 'The same day' }, why: '17:00 - 08:30.' },
    { in: { start: '09:00', end: '09:10', rest: '20' }, error: 'Breaks are longer', why: 'A 20 minute break does not fit in 10 minutes.' },
  ],
  'time-add': [
    { in: { list: '7:30\n8:15\n6h 45m\n-30 min' }, out: { Total: '22 h', 'Decimal hours': '22.00 h', 'Total minutes': '1,320', Entries: '4', Average: '5 h 30 min' }, why: '450 + 495 + 405 - 30 = 1,320 min; / 4 = 330.' },
    { in: { list: '2h\n-3 hours' }, out: { Total: '-1 h', 'Decimal hours': '-1.00 h' }, why: '2 - 3 = -1.' },
    { in: { list: '7:30\nabc' }, error: 'We could not read "abc"', why: 'Letters alone are not a time.' },
  ],
  'decimal-time': [
    { in: { mode: 'decimal', hours: '7', mins: '45', round: '1' }, out: { 'Decimal hours': '7.75 h', Minutes: '465', 'Changed by rounding': '0 min' }, why: '45 / 60 = 0.75.' },
    { in: { mode: 'clock', value: '7.3', round: '1' }, out: { 'Hours and minutes': '7 h 18 min' }, why: '0.3 x 60 = 18.' },
    { in: { mode: 'decimal', hours: '7', mins: '52', round: '15' }, out: { 'Decimal hours': '7.75 h', 'Changed by rounding': '-7 min' }, why: '52 is closer to 45 (7 away) than 60 (8 away).' },
  ],
  'unix-time': [
    { in: { mode: 'stamp', stamp: '1800000000', unit: 's' }, out: { 'New Zealand time': '9:00 pm, Friday, 15 January 2027', UTC: '8:00 am, Friday, 15 January 2027', 'New Zealand offset': 'UTC+13 (daylight time)', 'ISO 8601': '2027-01-15T08:00:00.000Z' }, why: 'Python datetime: 08:00 UTC, plus 13 hours.' },
    { in: { mode: 'stamp', stamp: '1800000000000', unit: 'ms' }, out: { 'New Zealand time': '9:00 pm, Friday, 15 January 2027', 'Unix seconds': '1800000000' }, why: 'The same moment in milliseconds.' },
    { in: { mode: 'date', date: '2027-07-01', time: '12:00' }, out: { 'Unix seconds': '1814400000', 'New Zealand offset': 'UTC+12 (standard time)' }, why: 'Python zoneinfo: 1 July 2027 00:00 UTC.' },
    { in: { mode: 'date', date: '2027-01-15', time: '21:00' }, out: { 'Unix seconds': '1800000000' }, why: 'The first example in reverse.' },
    { in: { mode: 'date', date: '2027-04-04', time: '02:30' }, out: { 'Unix seconds': '1806762600' }, why: 'Python zoneinfo with fold=1, the second 2:30 am.' },
    { in: { mode: 'stamp', stamp: '-2208988800', unit: 's' }, out: { 'New Zealand time': '11:30 am, Monday, 1 January 1900', 'New Zealand offset': 'UTC+11.5 (historic time)' }, why: 'New Zealand kept 11 h 30 min ahead of Greenwich until 1941.' },
    { in: { mode: 'stamp', stamp: '1800000000000', unit: 's' }, error: 'Choose milliseconds', why: '13 digits read as seconds is tens of thousands of years away.' },
  ],
  'sunrise-sunset': [
    { in: { place: 'invercargill', date: '2027-06-22' }, out: { Sunrise: '8:31 am', Sunset: '5:06 pm', Daylight: '8 h 35 min', 'First light': '7:56 am', 'Last light': '5:41 pm' }, why: 'Separate Python run of the full NOAA (Meeus) method: 8:30.9, 17:06.0, 7:55.9, 17:41.1. Published shortest day is 8 h 35 min.' },
    { in: { place: 'invercargill', date: '2027-12-22' }, out: { Daylight: '15 h 49 min', Sunset: '9:39 pm' }, why: 'Same Python method: 15 h 48.98 min, and sunset 21:39.3 in daylight time. Published day length is 15 h 48 min.' },
    { in: { place: 'auckland', date: '1970-01-15' }, out: { Sunrise: '5:17 am', Sunset: '7:42 pm' }, why: 'New Zealand had no daylight saving in January 1970, so times are an hour earlier than the same day now.' },
  ],
  'day-length': [
    { in: { place: 'invercargill', other: 'auckland', year: '2027' }, out: { 'Shortest day': '8 h 35 min, about 22 June 2027', 'Longest day': '15 h 49 min, about 22 December 2027', 'Other town, shortest': '9 h 38 min' }, why: 'The 2027 solstices fall on 22 June and 22 December New Zealand time. Python Meeus method: 8 h 35.1, 15 h 49.0 and, for Auckland, 9 h 38.0.' },
    { in: { place: 'wellington', other: 'wellington', year: '2027' }, out: { 'Shortest day': '9 h 11 min, about 22 June 2027', 'Other town, shortest': '9 h 11 min' }, why: 'Python Meeus method: 9 h 11.5 min. Comparing a town with itself gives the same figure.' },
  ],
  'event-countdown': [
    { in: { name: 'Wedding', date: '2027-12-01', today: '2027-01-15', began: '2026-12-01' }, out: { Countdown: '320 days to go', 'Weeks and days': '45 weeks 5 days', 'Months and days': '10 months 16 days', Weekends: '46', Weekdays: '228', 'Event day': 'Wednesday, 1 December 2027', 'Wait so far': '12.3%' }, why: 'Python: 320 days with 46 Saturdays and 228 weekdays. 45 of 365 days waited is 12.3%.' },
    { in: { name: 'Christmas', date: '2026-12-25', today: '2027-01-15', began: '2026-12-01' }, out: { Countdown: '21 days ago', 'Wait so far': 'Not worked out' }, why: '6 + 15 = 21.' },
    { in: { name: 'Exam', date: '2027-01-15', today: '2027-01-15', began: '2027-01-15' }, out: { Countdown: 'Exam is today', 'Wait so far': 'Not worked out' }, why: 'The event is the same day, so 0 days.' },
    { in: { name: 'Trip', date: '2027-03-01', today: '2027-01-15', began: '2027-02-01' }, out: { Countdown: '45 days to go', 'Wait so far': 'Not worked out' }, why: '16 + 28 + 1 = 45. Planning has not started yet.' },
    { in: { name: 'Far off', date: '2200-01-01', today: '2027-01-15' }, error: 'within about 100 years', why: '173 years away.' },
  ],
  'half-birthday': [
    { in: { birth: '2000-01-01', time: '12:00', today: '2027-01-15' }, out: { 'Next half-birthday': 'Thursday, 1 July 2027', 'Days old': '9,876', '10,000 days old': 'Wednesday, 19 May 2027', '1 billion seconds old': '1:46 pm, Tuesday, 9 September 2031', 'Next milestone': '10,000 days old, in 124 days' }, why: 'Python: 1 January 2000 + 10,000 days is 19 May 2027; noon + 1e9 seconds is 9 September 2031 13:46:40.' },
    { in: { birth: '2003-08-31', today: '2028-01-01' }, out: { 'Next half-birthday': 'Tuesday, 29 February 2028' }, why: 'Six months after 31 August is the last day of February, and 2028 is a leap year.' },
    { in: { birth: '1930-08-31', today: '2027-01-15' }, out: { 'Next milestone': 'You have passed them all' }, why: '30,000 days old was 19 October 2012.' },
    { in: { birth: '2024-04-20', today: '2027-01-15' }, out: { 'Next milestone': '1,000 days old, in 0 days' }, why: 'Python: 20 April 2024 + 1,000 days is 15 January 2027.' },
    { in: { birth: '2028-01-01', today: '2027-01-15' }, error: 'on or before the date you are counting from', why: 'Not born yet.' },
  ],
};
export default cases;
