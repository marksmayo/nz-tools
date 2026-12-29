import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'mortgage-repayment': [
    {
      in: { loan: '500000', rate: '6', years: '30', frequency: 'monthly' },
      out: { 'Monthly repayment': '$2,997.75', 'Total interest': '$579,191' },
      why: 'Textbook table loan: 0.5% a month over 360 months has factor 0.00599551, x 500,000 = 2,997.75; x 360 - 500,000 = 579,191.',
    },
    {
      in: { loan: '52000', rate: '0', years: '10', frequency: 'weekly' },
      out: { 'Weekly repayment': '$100.00', 'Total interest': '$0' },
      why: 'No interest: 52,000 / 520 weeks = 100.',
    },
  ],
  'mortgage-extra-repayments': [
    {
      in: { loan: '300000', rate: '6', years: '20', frequency: 'monthly', extra: '200' },
      out: { 'Interest saved': '$36,571', 'Time saved': '2 years 11 months', 'New monthly repayment': '$2,349.29' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. 0.5% a month, 240 months, then $200 more each month.',
    },
    {
      in: { loan: '52000', rate: '0', years: '10', frequency: 'weekly', extra: '100' },
      out: { 'Interest saved': '$0', 'Time saved': '5 years', 'Mortgage-free in': '5 years', 'New weekly repayment': '$200.00' },
      why: 'No interest: 52,000 over 10 years is 100 a week. Paying 200 a week takes 260 weeks, which is 5 years.',
    },
  ],
  'mortgage-frequency': [
    {
      in: { loan: '500000', rate: '6', years: '30' },
      out: { 'Interest saved': '$124,060', 'Time saved': '5 years 6 months', 'Pay each fortnight': '$1,498.88', 'Extra paid each year': '$2,997.75' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Half the monthly 2,997.75 is paid 26 times a year at 6%/26.',
    },
    {
      in: { loan: '120000', rate: '0', years: '10' },
      out: { 'Interest saved': '$0', 'Time saved': '9 months', 'Pay each fortnight': '$500.00', 'Extra paid each year': '$1,000.00' },
      why: 'No interest: 120,000 over 10 years is 1,000 a month, so 500 a fortnight. 240 fortnights is 110.8 months, about 9 months sooner than 120.',
    },
  ],
  'mortgage-lump-sum': [
    {
      in: { loan: '400000', rate: '6', years: '25', lump: '50000', after: '0', then: 'keep' },
      out: { 'Interest saved': '$135,946', 'Time saved': '6 years', 'Monthly repayment afterwards': '$2,577.21', 'Balance after the lump sum': '$350,000' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. 50,000 comes off today and the repayment stays at the 25 year amount.',
    },
    {
      in: { loan: '120000', rate: '0', years: '10', lump: '30000', after: '5', then: 'lower' },
      out: { 'Interest saved': '$0', 'Time saved': '0 months', 'Monthly repayment afterwards': '$500.00', 'Balance after the lump sum': '$30,000' },
      why: 'No interest: 120,000 over 10 years falls 1,000 a month to 60,000 after 5 years. Less 30,000 leaves 30,000 over 60 months, 500 a month.',
    },
    {
      in: { loan: '120000', rate: '0', years: '10', lump: '60000', after: '5', then: 'keep' },
      error: 'which is $60,000',
      why: 'With no interest the balance after 5 of 10 years is 60,000, so 60,000 clears it and there is nothing left to compare.',
    },
    {
      in: { loan: '120000', rate: '0', years: '10', lump: '1000', after: '12', then: 'keep' },
      error: 'which is $0',
      why: 'After 12 years a 10 year loan is already repaid, so the balance is nil.',
    },
  ],
  'mortgage-borrowing-power': [
    {
      in: { income1: '100000', income2: '60000', living: '7000', repayments: '200', debts: '10000', kiwisaver: 'true', dti: 'owner', test: '7.1', years: '30' },
      out: { 'You could borrow about': '$398,071', 'What limits you': 'The bank test rate', 'Limit from debt to income': '$950,000', 'Take-home pay a month': '$9,875' },
      why: 'Take-home on 2026/27 brackets less 1.75% ACC and 3.5% KiwiSaver, less 7,200 a month, then the sum of 360 discounted payments at 7.1%. DTI limit is 160,000 x 6 - 10,000 = 950,000.',
    },
    {
      in: { income1: '150000', income2: '0', living: '1000', repayments: '0', debts: '0', kiwisaver: 'false', dti: 'investor', test: '0', years: '30' },
      out: { 'You could borrow about': '$1,050,000', 'What limits you': 'Debt to income', 'Limit from the test rate': '$2,879,925' },
      why: 'Test rate 0%: 360 x what is left each month. Investor DTI limit 150,000 x 7 = 1,050,000 is smaller.',
    },
  ],
  'mortgage-dti': [
    {
      in: { income: '150000', rent: '0', mortgage: '700000', cards: '10000', other: '40000', buyer: 'owner' },
      out: { 'Your DTI': '5.00', 'Total debt': '$750,000', 'Reserve Bank high-DTI level': 'Over 6', 'Room left': '$150,000' },
      why: '(700,000 + 10,000 + 40,000) / 150,000 = 5.00. Six times income is 900,000, so 150,000 is left.',
    },
    {
      in: { income: '100000', rent: '20000', mortgage: '960000', cards: '0', other: '0', buyer: 'investor' },
      out: { 'Your DTI': '8.00', 'Most debt within the level': '$840,000', 'Over by': '$120,000' },
      why: 'Income 100,000 + 20,000 rent = 120,000. 960,000 / 120,000 = 8. Seven times is 840,000, so 120,000 over.',
    },
  ],
  'mortgage-lvr': [
    {
      in: { value: '800000', loan: '680000', use: 'owner' },
      out: { 'Your LVR': '85%', 'Your equity': '$120,000', 'Extra deposit to reach 80%': '$40,000', 'Value needed for 80% with this loan': '$850,000' },
      why: '680,000 / 800,000 = 85%. 80% of 800,000 is 640,000, so 40,000 more is needed, or a value of 680,000 / 0.8 = 850,000.',
    },
    {
      in: { value: '600000', loan: '300000', use: 'investor' },
      out: { 'Your LVR': '50%', 'Largest loan at 70% LVR': '$420,000', 'Extra deposit to reach 70%': '$0' },
      why: '300,000 / 600,000 = 50%, under the investor line of 70% (420,000).',
    },
  ],
  'mortgage-interest-only': [
    {
      in: { loan: '500000', rate: '6', years: '30', only: '5' },
      out: { 'Interest-only repayment': '$2,500.00', 'Principal and interest repayment': '$2,997.75', 'Repayment after interest-only ends': '$3,221.51', 'Extra interest over the loan': '$37,261' },
      why: '500,000 x 0.5% = 2,500 interest-only. Extra interest is 60 x 2,500 + 300 x the 25 year repayment, less 360 x the 30 year repayment.',
    },
    {
      in: { loan: '240000', rate: '0', years: '20', only: '10' },
      out: { 'Interest-only repayment': '$0.00', 'Principal and interest repayment': '$1,000.00', 'Repayment after interest-only ends': '$2,000.00', 'Extra interest over the loan': '$0' },
      why: 'No interest: 240,000 over 240 months is 1,000, or 2,000 over the last 120 months.',
    },
    {
      in: { loan: '240000', rate: '5', years: '5', only: '5' },
      error: 'shorter than the total loan term',
      why: 'The interest-only period equals the whole term, so nothing would ever be repaid.',
    },
  ],
  'mortgage-refix-comparison': [
    {
      in: { loan: '400000', years: '20', term: '2', frequency: 'monthly', current: '6', offer: '5' },
      out: { 'New monthly repayment': '$2,639.82', 'Change per repayment': '$225.90 less', 'Interest over the new term': '$38,846', 'Interest at the old rate': '$46,760', 'Difference in repayments a year': '$2,711' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Interest added up over 24 months at 6% and 5%.',
    },
    {
      in: { loan: '400000', years: '20', term: '2', frequency: 'monthly', current: '5', offer: '6' },
      out: { 'New monthly repayment': '$2,865.72', 'Change per repayment': '$225.90 more' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Same loan moving up from 5% to 6%.',
    },
    {
      in: { loan: '10000', years: '2', current: '5', offer: '5', term: '3', frequency: 'monthly' },
      error: 'cannot be longer',
      why: 'A 3 year fix does not fit a loan with 2 years left.',
    },
  ],
  'mortgage-break-fee': [
    {
      in: { loan: '400000', months: '12', admin: '100', fixed: '6.5', offer: '5', wholesaleThen: '4.5', wholesaleNow: '3.5' },
      out: { 'Estimated break fee': '$4,100', 'Interest saved by moving': '$6,000', 'Better or worse off': '$1,900 better off', 'New rate needed to break even': '5.48%' },
      why: 'Fee: (4.5 - 3.5)% x 400,000 x 1 year + 100 = 4,100. Saving: (6.5 - 5)% x 400,000 = 6,000, so 1,900 ahead. Break-even 6.5 - 4,100/4,000 = 5.475%.',
    },
    {
      in: { loan: '400000', months: '12', admin: '100', fixed: '5', offer: '5', wholesaleThen: '3', wholesaleNow: '4' },
      out: { 'Estimated break fee': '$100', 'Better or worse off': '$100 worse off', 'New rate needed to break even': '4.98%' },
      why: 'Wholesale rates rose, so only the 100 fee applies. Saving (5 - 5)% = 0, so 100 worse off. Break-even 5 - 100/4,000 = 4.975%.',
    },
    {
      in: { loan: '400000', months: '12', admin: '100', fixed: '2', offer: '1', wholesaleThen: '6', wholesaleNow: '1' },
      out: { 'Estimated break fee': '$20,100', 'Better or worse off': '$16,100 worse off', 'New rate needed to break even': 'No rate is low enough' },
      why: 'Fee: 5% x 400,000 = 20,000 + 100. One point is worth 4,000, so the rate would have to be 2 - 5.025, below zero.',
    },
  ],
  'mortgage-fixed-split': [
    {
      in: { amount1: '300000', rate1: '5', amount2: '100000', rate2: '6', amount3: '100000', rate3: '7', years: '30', frequency: 'monthly' },
      out: { 'Blended rate': '5.6%', 'Combined monthly repayment': '$2,875.32', 'Total borrowed': '$500,000', 'Extra a year if every rate rises 1%': '$5,000' },
      why: '(300,000 x 5 + 100,000 x 6 + 100,000 x 7) / 500,000 = 5.6%. Repayments summed from each split over 360 months.',
    },
    {
      in: { amount1: '260000', rate1: '0', amount2: '0', rate2: '5', amount3: '0', rate3: '5', years: '10', frequency: 'fortnightly' },
      out: { 'Blended rate': '0%', 'Combined fortnightly repayment': '$1,000.00', 'Total borrowed': '$260,000' },
      why: 'One split with no interest: 260,000 / (10 x 26) = 1,000 a fortnight.',
    },
  ],
  'mortgage-rate-rise': [
    {
      in: { loan: '500000', rate: '5', years: '30', frequency: 'monthly', rise: '1' },
      out: { 'Repayment after the rise': '$2,997.75', 'Repayment now': '$2,684.11', 'Extra each repayment': '$313.64', 'Extra a year': '$3,764' },
      why: 'Table loan over 360 months: 500,000 at 5% is 2,684.11 and at 6% is 2,997.75, so 313.64 more a month.',
    },
    {
      in: { loan: '52000', rate: '0', years: '10', frequency: 'weekly', rise: '2' },
      out: { 'Repayment after the rise': '$110.35', 'Repayment now': '$100.00', 'Extra each repayment': '$10.35' },
      why: 'From 0% (52,000 / 520 weeks = 100) to 2% (sum of 520 weekly discount factors).',
    },
  ],
  'mortgage-offset': [
    {
      in: { loan: '300000', rate: '6', years: '25', savings: '30000', tax: '30.0' },
      out: { 'Interest saved': '$85,296', 'Time saved': '3 years 8 months', 'Interest saved in the first month': '$150.00', 'Savings rate needed to match': '8.57%' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Interest is charged on the balance less 30,000. First month 30,000 x 0.5% = 150. Matching rate 6 / 0.7 = 8.57%.',
    },
    {
      in: { loan: '12000', rate: '12', years: '1', savings: '20000', tax: '33.0' },
      out: { 'Interest saved': '$794', 'Time saved': '0 months', 'Interest saved in the first month': '$120.00', 'Savings rate needed to match': '17.91%' },
      why: 'Savings cover the whole 12,000 loan, so all interest goes. 12,000 / 1,066.19 needs 12 payments, the same number. 12 / 0.67 = 17.91%.',
    },
  ],
  'mortgage-revolving-credit': [
    {
      in: { limit: '20000', rate: '6', fixed: '6', pay: '8000', spend: '6000', style: 'even' },
      out: { 'Better option': 'Revolving credit', 'Better by': '$242', 'Revolving credit interest': '$328', 'Fixed loan interest': '$570', 'Time to clear the revolving credit': '11 months', 'Monthly surplus': '$2,000' },
      why: 'Python month by month: interest on balance - 8,000 + half of 6,000, balance falls 2,000 less interest. The fixed loan takes 2,000 a month at the same 6%.',
    },
    {
      in: { limit: '50000', rate: '12', fixed: '3', pay: '8000', spend: '7000', style: 'card' },
      out: { 'Better option': 'Fixed loan', 'Better by': '$9,266', 'Revolving credit interest': '$12,746', 'Time to clear the revolving credit': '5 years 3 months' },
      why: 'Card spending, so interest is on balance - 8,000 at 1% a month, against a fixed loan at 0.25% a month. The rate gap is too big and the fixed loan wins.',
    },
    {
      in: { limit: '50000', rate: '6', fixed: '5', pay: '7000', spend: '7000', style: 'even' },
      error: 'Lower the spending',
      why: 'Spending equals pay, so there is no surplus to bring the balance down.',
    },
    {
      in: { limit: '100000', rate: '0', fixed: '9', pay: '7000', spend: '6500', style: 'even' },
      out: { 'Better option': 'Revolving credit', 'Better by': 'The fixed loan would take over 100 years', 'Revolving credit interest': '$0', 'Fixed loan interest': 'Never cleared at this surplus', 'Time to clear the revolving credit': '16 years 8 months' },
      why: 'Balance 100,000 at 0% clears with 500 a month in 200 months, but at a fixed 9% the interest alone is 750 a month.',
    },
  ],
  'mortgage-term-comparison': [
    {
      in: { loan: '500000', rate: '6', frequency: 'monthly' },
      out: { 'Interest saved, 15 years instead of 30': '$319,720', 'Interest saved, 20 years instead of 30': '$219,474', 'Interest saved, 25 years instead of 30': '$112,739', '15 years: monthly repayment': '$4,219.28', '30 years: monthly repayment': '$2,997.75' },
      why: 'Table loan at 0.5% a month: total interest is repayment x months - 500,000 for each term.',
    },
    {
      in: { loan: '390000', rate: '0', frequency: 'fortnightly' },
      out: { 'Interest saved, 15 years instead of 30': '$0', '15 years: fortnightly repayment': '$1,000.00', '20 years: fortnightly repayment': '$750.00', '25 years: fortnightly repayment': '$600.00', '30 years: fortnightly repayment': '$500.00' },
      why: 'No interest: 390,000 over 390, 520, 650 and 780 fortnights.',
    },
  ],
  'mortgage-payoff-date': [
    {
      in: { loan: '12000', rate: '0', pay: '1000', frequency: 'monthly', next: '2027-01-15' },
      out: { 'Mortgage-free date': 'Wednesday, 15 December 2027', 'Time left': '1 year', 'Repayments left': '12', 'Interest still to pay': '$0', 'Final repayment': '$1,000.00' },
      why: 'No interest: 12 payments of 1,000 from 15 January 2027, so the last is 15 December 2027, a Wednesday.',
    },
    {
      in: { loan: '2500', rate: '0', pay: '1000', frequency: 'weekly', next: '2027-01-04' },
      out: { 'Mortgage-free date': 'Monday, 18 January 2027', 'Repayments left': '3', 'Final repayment': '$500.00' },
      why: '2,500 at 1,000 a week needs 3 payments: 4, 11 and 18 January 2027. The last is 500.',
    },
    {
      in: { loan: '2000', rate: '26', pay: '1100', frequency: 'fortnightly', next: '2027-01-04' },
      out: { 'Mortgage-free date': 'Monday, 18 January 2027', 'Interest still to pay': '$29', 'Final repayment': '$929.20' },
      why: 'At 26% the fortnightly rate is 1%. 2,000 + 20 - 1,100 = 920; 920 + 9.20 = 929.20 is the second and last payment, 14 days later.',
    },
    {
      in: { loan: '500000', rate: '6', pay: '2500', frequency: 'monthly', next: '2027-01-04' },
      error: 'first period’s interest is $2,500.00',
      why: 'Interest is 500,000 x 6% / 12 = 2,500 a month, so 2,500 never reduces the loan.',
    },
  ],
  'mortgage-halfway-point': [
    {
      in: { loan: '500000', rate: '6', years: '30' },
      out: { 'Balance reaches half after': '21 years', 'Repayments become mostly principal from': 'Month 223 (year 19)', 'Interest paid by the halfway point': '$505,127', 'Share of the term used to get halfway': '70%', 'Total interest over the loan': '$579,191' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Find the first month the balance is 250,000 or less, and the first month interest is under half the repayment.',
    },
    {
      in: { loan: '120000', rate: '0', years: '10' },
      out: { 'Balance reaches half after': '5 years', 'Repayments become mostly principal from': 'Month 1 (year 1)', 'Interest paid by the halfway point': '$0', 'Share of the term used to get halfway': '50%' },
      why: 'No interest: the balance falls evenly, so half is gone at 5 of 10 years and every payment is principal.',
    },
  ],
  'mortgage-cashback': [
    {
      in: { years: '30', claw: '36', loan: '500000', rateA: '5.5', cashA: '5000', rateB: '5', cashB: '1000', term: '2', leave: '12' },
      out: { 'Cheaper offer': 'Offer B', 'Cheaper by': '$996', 'Offer A cashback to repay if you leave': '$3,333', 'Offer B cashback to repay if you leave': '$667' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Interest over 24 months less cashback for each offer. Leaving after 12 of 36 months repays two thirds: 3,333 and 667.',
    },
    {
      in: { years: '30', claw: '36', loan: '300000', rateA: '5', cashA: '3000', rateB: '5', cashB: '1000', term: '1', leave: '40' },
      out: { 'Cheaper offer': 'Offer A', 'Cheaper by': '$2,000', 'Offer A cashback to repay if you leave': '$0' },
      why: 'Same rate on both, so the extra 2,000 of cashback decides it. After 40 months the 36 month clawback has run out.',
    },
    {
      in: { years: '2', claw: '36', loan: '300000', rateA: '5', cashA: '3000', rateB: '5', cashB: '1000', term: '3', leave: '40' },
      error: 'cannot be longer than the loan term',
      why: 'Three years of comparison does not fit a two year loan.',
    },
    {
      in: { years: '30', claw: '36', loan: '300000', rateA: '5', cashA: '0', rateB: '5', cashB: '0', term: '1', leave: '12' },
      out: { 'Cheaper offer': 'Both the same', 'Cheaper by': '$0' },
      why: 'Same rate and no cashback on either.',
    },
  ],
  'mortgage-switch-bank': [
    {
      in: { loan: '500000', years: '25', current: '5.5', offer: '5', legal: '1200', breakFee: '800', clawback: '1000', cashback: '1000', horizon: '3' },
      out: { 'After the period you are': '$5,442 better off', 'Time to break even': '10 months', 'Upfront cost': '$2,000', 'Interest saved over the period': '$7,442' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Upfront 1,200 + 800 + 1,000 - 1,000 = 2,000. Monthly interest saving starts at 500,000 x 0.5% / 12 = 208.',
    },
    {
      in: { loan: '500000', years: '25', current: '5.5', offer: '5', legal: '1000', breakFee: '9000', clawback: '0', cashback: '0', horizon: '1' },
      out: { 'After the period you are': '$7,505 worse off', 'Time to break even': 'Not within 12 months' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. Upfront 10,000 against about 2,500 saved in the first year.',
    },
    {
      in: { loan: '500000', years: '25', current: '5', offer: '5', legal: '1000', breakFee: '0', clawback: '0', cashback: '3000', horizon: '2' },
      out: { 'After the period you are': '$2,000 better off', 'Time to break even': 'Straight away', 'Upfront gain': '$2,000', 'Interest saved over the period': '$0' },
      why: 'Same rate, and cashback of 3,000 beats 1,000 of legal fees by 2,000 on day one.',
    },
    {
      in: { loan: '500000', years: '2', current: '5', offer: '5', legal: '1000', breakFee: '0', clawback: '0', cashback: '3000', horizon: '3' },
      error: 'no further than the years left',
      why: 'Looking 3 years ahead does not fit 2 years left.',
    },
    {
      in: { loan: '500000', years: '25', current: '4.99', offer: '5.29', legal: '1200', breakFee: '0', clawback: '0', cashback: '5000', horizon: '3' },
      out: { 'After the period you are': '$662 worse off', 'Time to break even': 'Ahead at first, worse off after 2 years 7 months', 'Upfront gain': '$3,800' },
      why: 'The 3,800 of net cashback is worth about 30 months of the extra 0.3% interest, which starts at 125 a month.',
    },
  ],
  'mortgage-low-equity-margin': [
    {
      in: { value: '700000', loan: '630000', rate: '5.25', margin: '0.75', years: '30', growth: '3' },
      out: { 'Total cost of the margin': '$13,155', 'Time until 80% LVR': '2 years 10 months', 'Margin cost in the first month': '$393.75', 'LVR today': '90%', 'Extra deposit to avoid the margin': '$70,000' },
      why: 'Python month by month at 6% with the value growing 3% a year. First month 630,000 x 0.75% / 12 = 393.75. 630,000 - 560,000 = 70,000 short of 80%.',
    },
    {
      in: { value: '500000', loan: '400000', rate: '5', margin: '0.75', years: '30', growth: '0' },
      out: { 'Total cost of the margin': '$0', 'Time until 80% LVR': '0 months', 'Margin cost in the first month': '$0.00', 'LVR today': '80%' },
      why: '400,000 / 500,000 is already 80%, so no margin applies.',
    },
  ],
  'mortgage-first-home-loan': [
    {
      in: { price: '600000', capOne: '95000', capGroup: '150000', fee: '1.2', rate: '5.2', years: '30', buyer: 'group', income: '140000', deposit: '30000' },
      out: { Result: 'Meets both checks', 'Income compared with the cap': '$10,000 under', 'Smallest deposit (5%)': '$30,000', 'Your deposit': '5%', 'Insurance fee': '$6,840', 'Loan including the fee': '$576,840', 'Fortnightly repayment': '$1,461.21' },
      why: '150,000 - 140,000 = 10,000 under. 5% of 600,000 is 30,000. Fee 570,000 x 1.2% = 6,840, loan 576,840, repaid over 780 fortnights at 0.2%.',
    },
    {
      in: { price: '600000', capOne: '95000', capGroup: '150000', fee: '1.2', rate: '5.2', years: '30', buyer: 'one', income: '100000', deposit: '60000' },
      out: { Result: 'Income over the cap', 'Income compared with the cap': '$5,000 over', 'Your deposit': '10%' },
      why: 'One buyer on 100,000 is 5,000 over the 95,000 cap. The deposit of 60,000 is 10%.',
    },
    {
      in: { price: '600000', capOne: '95000', capGroup: '150000', fee: '1.2', rate: '5.2', years: '30', buyer: 'dependants', income: '90000', deposit: '20000' },
      out: { Result: 'Deposit too small', 'Income compared with the cap': '$60,000 under' },
      why: '20,000 is under the 30,000 minimum, while 90,000 is inside the 150,000 cap.',
    },
    {
      in: { price: '600000', capOne: '95000', capGroup: '150000', fee: '1.2', rate: '5.2', years: '30', buyer: 'group', income: '160000', deposit: '20000' },
      out: { Result: 'Income over the cap and deposit too small' },
      why: '160,000 is over 150,000 and 20,000 is under 30,000.',
    },
    {
      in: { price: '600000', capOne: '95000', capGroup: '150000', fee: '1.2', rate: '5.2', years: '30', buyer: 'group', income: '90000', deposit: '600000' },
      error: 'do not need a loan',
      why: 'A 600,000 deposit on a 600,000 house needs no loan.',
    },
  ],
  'mortgage-fix-break-even-rate': [
    {
      in: { loan: '500000', short: '5', longYears: '2', long: '5.3', guess: '5.2' },
      out: { 'Break-even rate in a year': '5.6%', 'Cheaper on your guess': 'Fix for 1 year, then refix', 'Cheaper by': '$2,000', 'Interest saved in year one by going short': '$1,500' },
      why: '2 x 5.3 - 5 = 5.6%. A guess of 5.2% is 0.4 points lower, worth 2,000 on 500,000. Year one saves 0.3% = 1,500.',
    },
    {
      in: { loan: '500000', short: '5', longYears: '3', long: '5.4', guess: '6' },
      out: { 'Break-even rate in a year': '5.6%', 'Cheaper on your guess': 'Fix for 3 years', 'Cheaper by': '$4,000' },
      why: '(3 x 5.4 - 5) / 2 = 5.6%. A guess of 6% is 0.4 points higher for two years: 0.8% of 500,000 = 4,000.',
    },
  ],
  'mortgage-top-up': [
    {
      in: { amount: '30000', rate: '6', years: '25', fee: '0', loanRate: '12', loanYears: '5', loanFee: '200' },
      out: { 'Cost on the mortgage': '$27,987', 'Cost as a personal loan': '$10,240', 'Cost if you pay the top-up off fast': '$4,799', 'Repayment to do that': '$579.98 a month' },
      why: 'Repayment x months - 30,000 for each option: 0.5% over 300 months, 1% over 60 months plus 200, and 0.5% over 60 months.',
    },
    {
      in: { amount: '12000', rate: '0', years: '10', fee: '100', loanRate: '0', loanYears: '2', loanFee: '250' },
      out: { 'Cost on the mortgage': '$100', 'Cost as a personal loan': '$250', 'Cost if you pay the top-up off fast': '$100', 'Repayment to do that': '$500.00 a month' },
      why: 'No interest anywhere, so only the fees of 100 and 250 count. 12,000 over 24 months is 500.',
    },
  ],
  'mortgage-flatmate-boost': [
    {
      in: { loan: '400000', rate: '5.2', years: '25', board: '250', costs: '100', weeks: '52', stay: '5' },
      out: { 'Time saved': '4 years', 'Interest saved': '$74,406', 'Average extra each week': '$150.00', 'Extra each year': '$7,800' },
      why: 'Worked separately by stepping through the loan period by period in Python, with the repayment from the sum of discount factors. 0.1% a week. (250 - 100) x 52 / 52 = 150 extra for the first 260 weeks.',
    },
    {
      in: { loan: '52000', rate: '0', years: '10', board: '204', costs: '100', weeks: '26', stay: '1' },
      out: { 'Time saved': '6 months', 'Interest saved': '$0', 'Average extra each week': '$52.00', 'Extra each year': '$2,704' },
      why: 'No interest: 52,000 over 10 years is 100 a week. (204 - 100) x 26 / 52 = 52 extra for 52 weeks is 2,704, which is 27 whole weeks of payments, about 6 months.',
    },
    {
      in: { loan: '52000', rate: '0', years: '10', board: '100', costs: '100', weeks: '50', stay: '1' },
      error: 'more than your extra costs',
      why: 'Board of 100 only just covers 100 of costs.',
    },
  ],
  'mortgage-serviceability-test': [
    {
      in: { loan: '500000', years: '30', rate: '6', test: '7', income: '8500', living: '4300', debts: '200' },
      out: { 'At the test rate': 'Pass, $673 a month spare', 'Repayment at the test rate': '$3,326.51', 'Repayment you would really pay': '$2,997.75', 'Available for a mortgage': '$4,000', 'Your breaking point': '8.94%' },
      why: 'Available 8,500 - 4,300 - 200 = 4,000. The 7% repayment is 3,326.51, leaving 673. The breaking point comes from bisecting for a 4,000 repayment.',
    },
    {
      in: { loan: '500000', years: '30', rate: '6', test: '7', income: '5000', living: '4000', debts: '0' },
      out: { 'At the test rate': 'Short by $2,327 a month', 'Your breaking point': 'Not affordable at any rate' },
      why: 'Available 1,000 a month, but even with no interest 500,000 over 360 months is 1,388.89.',
    },
    {
      in: { loan: '500000', years: '30', rate: '6', test: '7', income: '20000', living: '0', debts: '0' },
      out: { 'At the test rate': 'Pass, $16,673 a month spare', 'Your breaking point': 'Over 30%' },
      why: 'Available 20,000 a month. At 30% the repayment is about 500,000 x 2.5% = 12,500, still covered.',
    },
  ],
};
export default cases;
