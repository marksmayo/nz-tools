import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'compound-interest': [
    {
      in: { start: '1000', deposit: '100', frequency: 'monthly', rate: '12', compound: 'monthly', years: '2' },
      out: { 'Final balance': '$3,967.08', 'You put in': '$3,400.00', 'Interest earned': '$567.08', 'Effective annual rate': '12.68%' },
      why: '1% a month for 24 months: adding 100 to 1.01 x the balance 24 times gives 3,967.08. Paid in 1,000 + 2,400. 1.01^12 = 1.1268.',
    },
    {
      in: { start: '500', deposit: '10', frequency: 'weekly', rate: '0', compound: 'annually', years: '1' },
      out: { 'Final balance': '$1,020.00', 'Interest earned': '$0.00' },
      why: 'No interest: 500 + 52 x 10 = 1,020.',
    },
  ],
  'term-deposit': [
    {
      in: { amount: '10000', rate: '4', months: '12', paid: 'end', rwt: '30.0' },
      out: { 'Interest after tax': '$280.00', 'Interest before tax': '$400.00', 'RWT taken out': '$120.00', 'Deposit plus interest': '$10,280.00', 'After-tax rate': '2.8% a year' },
      why: '10,000 x 4% = 400; 30% tax is 120, leaving 280.',
    },
    {
      in: { amount: '10000', rate: '6', months: '14', paid: '3m', rwt: '30.0' },
      out: { 'Interest after tax': '$499.65', 'Interest before tax': '$713.78' },
      why: 'After tax 4.2% a year: four quarters at 1.05% then two months at 0.35% each, 10,000 x 1.0105^4 x 1.007 = 10,499.65. 499.65 / 0.7 = 713.78.',
    },
    {
      in: { amount: '10000', rate: '6', months: '12', paid: '1m', rwt: '33.0' },
      out: { 'Interest after tax': '$409.49' },
      why: 'After tax 4.02% a year, 0.335% a month: 10,000 x 1.00335^12 = 10,409.49.',
    },
  ],
  'savings-goal': [
    {
      in: { goal: '5000', saved: '1000', from: '2027-01-01', by: '2028-01-01', frequency: 'fortnightly', rate: '2.6' },
      out: { 'Save each payday': '$150.93', 'Paydays to go': '26', 'Total you add': '$3,924.22', 'Interest helps with': '$75.78' },
      why: '365 days hold 26 fortnights at 0.1% each. 1,000 grows to 1,026.33; (5,000 - 1,026.33) / 26.3276 = 150.93.',
    },
    {
      in: { goal: '1400', saved: '0', from: '2027-01-31', by: '2028-03-31', frequency: 'monthly', rate: '0' },
      out: { 'Save each payday': '$100.00', 'Paydays to go': '14' },
      why: '31 January 2027 to 31 March 2028 is 14 months; 1,400 / 14 = 100.',
    },
    {
      in: { goal: '1000', saved: '1200', from: '2027-01-01', by: '2027-02-01', frequency: 'weekly', rate: '0' },
      out: { 'Save each payday': '$0.00', 'Paydays to go': '4' },
      why: 'Already past the goal. 31 days hold 4 whole weeks.',
    },
    {
      in: { from: '2027-05-01', by: '2027-04-01' },
      error: 'at least one pay period',
      why: 'The goal date is before the start date.',
    },
    {
      in: { from: '2027-05-01', by: '2027-05-10', frequency: 'fortnightly' },
      error: 'at least one pay period',
      why: 'Nine days is less than a fortnight.',
    },
  ],
  'emergency-fund': [
    {
      in: { housing: '600', food: '0', bills: '0', transport: '0', other: '0', months: '3', saved: '1300', saving: '100' },
      out: { 'Emergency fund target': '$7,800', 'Your savings would last': '0.5 months', 'Still to save': '$6,500', 'Time to build it': '1 year 3 months' },
      why: '600 x 52 / 12 = 2,600 a month, x 3 = 7,800. 6,500 at 100 a week is 65 weeks = 15 months.',
    },
    {
      in: { housing: '600', food: '0', bills: '0', transport: '0', other: '0', months: '1', saved: '0', saving: '0' },
      out: { 'Emergency fund target': '$2,600', 'Time to build it': 'Not until you start saving' },
      why: 'One month is 2,600 and nothing is going in.',
    },
    {
      in: { housing: '0', food: '0', bills: '0', transport: '0', other: '0', months: '6', saved: '100' },
      out: { 'Emergency fund target': '$0', 'Your savings would last': 'No costs entered', 'Time to build it': 'Already there' },
      why: 'With no costs there is nothing to cover.',
    },
  ],
  'pie-vs-term-deposit': [
    {
      in: { amount: '10000', pie: '5', pir: '28.0', td: '5', rwt: '33.0', years: '5' },
      out: { 'Better after tax': 'PIE fund', 'Ahead by': '$143.30', 'PIE after tax': '3.6% a year', 'Term deposit after tax': '3.35% a year', 'Term deposit rate needed to match the PIE': '5.37%' },
      why: '5 x 0.72 = 3.6 and 5 x 0.67 = 3.35. 10,000 x (1.036^5 - 1.0335^5) = 11,934.35 - 11,791.05. 3.6 / 0.67 = 5.37.',
    },
    {
      in: { amount: '10000', pie: '4', pir: '28.0', td: '5', rwt: '10.5', years: '1' },
      out: { 'Better after tax': 'Term deposit', 'Ahead by': '$159.50' },
      why: 'Term deposit keeps 447.50; PIE keeps 288.',
    },
    {
      in: { amount: '10000', pie: '5', pir: '17.5', td: '5', rwt: '17.5', years: '3' },
      out: { 'Better after tax': 'No difference', 'Ahead by': '$0.00' },
      why: 'Same return and the same tax rate.',
    },
  ],
  'pir-finder': [
    {
      in: { income1: '15600', pie1: '37900', income2: '90000', pie2: '0' },
      out: { 'Your PIR': '10.5%', 'Based on last tax year': '10.5%', 'Based on the year before': '28%' },
      why: '15,600 is at the first limit and 15,600 + 37,900 = 53,500 is at the second, so 10.5%. The lower year counts.',
    },
    {
      in: { income1: '53501', pie1: '0', income2: '53500', pie2: '24600' },
      out: { 'Your PIR': '17.5%', 'Based on last tax year': '28%', 'Based on the year before': '17.5%' },
      why: 'One dollar over 53,500 means 28%. 53,500 + 24,600 = 78,100 is exactly on the 17.5% limit.',
    },
    {
      in: { income1: '15000', pie1: '40000', income2: '50000', pie2: '30000' },
      out: { 'Your PIR': '17.5%', 'Based on the year before': '28%' },
      why: '15,000 + 40,000 = 55,000 is over 53,500, so 17.5%. 50,000 + 30,000 = 80,000 is over 78,100, so 28%.',
    },
  ],
  'fif-tax': [
    {
      in: { cost: '80000', opening: '100000', bought: '0', sold: '0', dividends: '2000', quick: '0', foreignTax: '300', rate: '33.0', closing: '110000' },
      out: { 'NZ tax to pay': '$1,350.00', 'Taxable income': '$5,000.00', 'Method used': 'Fair dividend rate', 'CV income': '$12,000.00', 'Foreign tax credit used': '$300.00' },
      why: 'FDR 5% x 100,000 = 5,000, below the CV gain of 10,000 + 2,000. 5,000 x 33% = 1,650 less 300.',
    },
    {
      in: { cost: '80000', opening: '100000', bought: '0', sold: '0', dividends: '2000', quick: '0', foreignTax: '300', rate: '33.0', closing: '99000' },
      out: { 'NZ tax to pay': '$30.00', 'Taxable income': '$1,000.00', 'Method used': 'Comparative value' },
      why: 'CV = 99,000 + 2,000 - 100,000 = 1,000, below 5,000. 330 less 300 = 30.',
    },
    {
      in: { cost: '50000', opening: '100000', bought: '0', sold: '0', dividends: '2000', quick: '0', foreignTax: '300', rate: '33.0', closing: '110000' },
      out: { 'NZ tax to pay': '$360.00', 'Method used': 'Dividends only (under the threshold)' },
      why: 'At the 50,000 threshold only the 2,000 dividend is taxed: 660 less 300.',
    },
    {
      in: { cost: '80000', threshold: 'proposed', opening: '100000', bought: '0', sold: '0', dividends: '2000', quick: '0', foreignTax: '300', rate: '33.0', closing: '80000' },
      out: { 'Taxable income': '$2,000.00', 'CV income': '$0.00' },
      why: '80,000 is under the proposed 100,000 threshold. The shares fell by more than the dividend, so CV is zero.',
    },
  ],
  'index-fund-growth': [
    {
      in: { start: '1000', monthly: '100', growth: '7', fee: '0.6', kind: 'overseas', pir: '28.0', years: '10' },
      out: { 'Value after fees and tax': '$17,065', 'You put in': '$13,000', Growth: '$4,065', 'Return after costs': '5% a year', 'Fees and tax reduce the total by': '$2,007' },
      why: '7 - 0.6 - 28% of 5 = 5%. Stepping 120 months gives 17,065.21, against 19,072.32 at 7%.',
    },
    {
      in: { start: '1000', monthly: '0', growth: '7', fee: '0.44', kind: 'local', yield: '2', pir: '28.0', years: '1' },
      out: { 'Value after fees and tax': '$1,060', 'Return after costs': '6% a year', 'Fees and tax reduce the total by': '$10' },
      why: 'Tax is 28% of 2 = 0.56, so 7 - 0.44 - 0.56 = 6%. 1,070 less 1,060 = 10.',
    },
  ],
  'investment-fees': [
    {
      in: { start: '10000', monthly: '100', growth: '6', years: '10', feeA: '0.5', fixedA: '0', feeB: '2', fixedB: '0' },
      out: { 'Difference at the end': '$3,446', 'Fund with more left': 'Fund A', 'Fund A balance': '$32,918', 'Fund B balance': '$29,472', 'Fund A fees cost you': '$1,238', 'Fund B fees cost you': '$4,684' },
      why: 'Stepping 120 months at 5.5%, 4% and 6% a year gives 32,917.58, 29,472.04 and 34,155.82.',
    },
    {
      in: { start: '10000', monthly: '0', growth: '5', years: '1', feeA: '0', fixedA: '24', feeB: '0', fixedB: '0' },
      out: { 'Difference at the end': '$25', 'Fund with more left': 'Fund B', 'Fund A balance': '$10,475', 'Fund B balance': '$10,500' },
      why: 'Fund A loses 2 a month, which with growth comes to 24.55.',
    },
    {
      in: { feeA: '1', feeB: '1', fixedA: '0', fixedB: '0' },
      out: { 'Difference at the end': '$0', 'Fund with more left': 'About the same' },
      why: 'Identical fees.',
    },
  ],
  'dividend-imputation': [
    {
      in: { dividend: '720', imputed: '100', income: '60000' },
      out: { 'End of year result': '$30.00 back', 'Gross dividend': '$1,000.00', 'Imputation credit': '$280.00', 'RWT withheld': '$50.00', 'Cash you receive': '$670.00', 'Your tax on the gross dividend': '$300.00' },
      why: '720 x 28/72 = 280. RWT 330 - 280 = 50. Tax at 30% is 300, and 330 has been paid.',
    },
    {
      in: { dividend: '720', imputed: '100', income: '200000' },
      out: { 'End of year result': '$60.00 to pay', 'Your tax on the gross dividend': '$390.00' },
      why: '39% of 1,000 is 390, less 330 already paid.',
    },
    {
      in: { dividend: '1000', imputed: '0', income: '100000' },
      out: { 'End of year result': 'Nothing more to pay', 'RWT withheld': '$330.00' },
      why: 'No credits, so RWT is the full 33%, the same as the tax rate.',
    },
    {
      in: { dividend: '720', imputed: '100', income: '0' },
      out: { 'End of year result': '$50.00 back', 'Credits carried forward': '$175.00' },
      why: 'Tax is 105. Of the 280 credit 105 is used and 175 carries forward, so only the 50 RWT comes back.',
    },
  ],
  'inflation-calculator': [
    {
      in: { amount: '1000', rate: '3', years: '10' },
      out: { 'What it will cost then': '$1,343.92', 'What your cash will still buy': '$744.09', 'Change in buying power': '-25.6%', 'Total price change': '34.4%' },
      why: '1.03^10 = 1.343916; 1,000 / 1.343916 = 744.09.',
    },
    {
      in: { amount: '100', rate: '0', years: '5' },
      out: { 'What it will cost then': '$100.00', 'Change in buying power': '0%' },
      why: 'No inflation, no change.',
    },
  ],
  'real-return': [
    {
      in: { rate: '4', tax: '30.0', inflation: '3.7', amount: '10000' },
      out: { 'Real return': '-0.87% a year', 'After tax, before inflation': '2.8% a year', 'Change in buying power over a year': '-$86.79', 'Return needed to keep up': '5.29% a year' },
      why: '4 x 0.7 = 2.8. 1.028 / 1.037 = 0.991321. 3.7 / 0.7 = 5.29.',
    },
    {
      in: { rate: '5', tax: '28.0', inflation: '3.6', amount: '10000' },
      out: { 'Real return': '0% a year', 'Change in buying power over a year': '$0.00', 'Return needed to keep up': '5% a year' },
      why: '5 x 0.72 = 3.6, exactly matching inflation.',
    },
  ],
  'rule-of-72': [
    {
      in: { mode: 'years', rate: '8' },
      out: { 'Rule of 72 estimate': '9 years', 'Exact time to double': '9 years', 'Time to triple': '14.3 years', 'Time to grow ten times': '29.9 years' },
      why: '72 / 8 = 9. ln 2 / ln 1.08 = 9.006, ln 3 / ln 1.08 = 14.27, ln 10 / ln 1.08 = 29.92.',
    },
    {
      in: { mode: 'rate', years: '8' },
      out: { 'Rule of 72 return': '9% a year', 'Exact return': '9.05% a year' },
      why: '72 / 8 = 9. The eighth root of 2 is 1.0905.',
    },
  ],
  'debt-snowball': [
    {
      in: { extra: '150', balance1: '1000', rate1: '12', min1: '50', balance2: '3000', rate2: '24', min2: '100', balance3: '0', balance4: '0' },
      out: { 'Avalanche saves': '$87.18', 'Snowball: debt free in': '1 year 4 months', 'Snowball: total interest': '$658.62', 'Avalanche: debt free in': '1 year 4 months', 'Avalanche: total interest': '$571.43', 'Total owing now': '$4,000.00', 'Debts included': '2' },
      why: 'A separate month by month run paying 300 a month gives 658.62 interest smallest first and 571.43 dearest first, both in 16 months.',
    },
    {
      in: { balance1: '0', balance2: '0', balance3: '0', balance4: '0' },
      error: 'at least one debt',
      why: 'Nothing is owed.',
    },
    {
      in: { extra: '0', balance1: '1000', rate1: '100', min1: '1', balance2: '0', balance3: '0', balance4: '0' },
      error: 'more than 50 years',
      why: 'Interest is 83 a month and only 1 is paid.',
    },
  ],
  'credit-card-payoff': [
    {
      in: { balance: '1000', rate: '24', pay: '100', minPct: '5', minAmount: '20' },
      out: { 'Time to clear the card': '1 year', 'Interest you will pay': '$127.03', 'Total paid': '$1,127.03', 'Paying only the minimum takes': '4 years 7 months', 'Interest on minimum payments': '$502.78' },
      why: 'A separate run at 2% a month clears in 12 payments with 127.03 interest. Paying 5% or 20 takes 55 months and 502.78.',
    },
    {
      in: { balance: '1000', rate: '48', pay: '100', minPct: '1', minAmount: '1' },
      out: { 'Paying only the minimum takes': 'More than 100 years', 'Interest on minimum payments': 'Keeps growing' },
      why: '4% interest is added each month and only 1% is paid, so the debt grows for ever.',
    },
    {
      in: { balance: '1000', rate: '24', pay: '20' },
      error: 'Pay more than $20.00',
      why: 'Interest is 1,000 x 2% = 20 a month.',
    },
    {
      in: { balance: '5000', rate: '20.95', pay: '250', minPct: '1.8', minAmount: '10' },
      out: { 'Paying only the minimum takes': 'More than 100 years', 'Interest on minimum payments': 'More than $65,487' },
      why: 'A separate run still owes $1,789.43 after 1,200 months, so the debt falls, but only just.',
    },
  ],
  'personal-loan': [
    {
      in: { amount: '10000', rate: '12', years: '2', frequency: 'monthly', setup: '250', admin: '5' },
      out: { 'Monthly repayment': '$487.50', 'True yearly rate with fees': '15.55%', 'Total to repay': '$11,700.07', Interest: '$1,330.07', Fees: '$370.00' },
      why: '10,250 at 1% over 24 months is 482.50, plus 5. The rate that discounts 24 payments of 487.50 back to 10,000 is 1.296% a month.',
    },
    {
      in: { amount: '5200', rate: '0', years: '1', frequency: 'weekly', setup: '0', admin: '0' },
      out: { 'Weekly repayment': '$100.00', 'True yearly rate with fees': '0%', Interest: '$0.00' },
      why: '5,200 / 52 = 100 with no interest or fees.',
    },
  ],
  'buy-now-pay-later': [
    {
      in: { price: '200', payments: '4', every: 'fortnightly', late: '1', fee: '10', other: '0', card: '20' },
      out: { 'Equivalent interest rate': '86.7% a year', 'Fees paid': '$10.00', 'Fees as a share of the price': '5%', 'Each payment': '$50.00', 'Total paid': '$210.00', 'Card interest on the same payments': '$2.31' },
      why: 'Owing 150, 100 then 50 for a fortnight each is 300 / 26 = 11.54 dollar-years. 10 / 11.54 = 86.7%; 11.54 x 20% = 2.31.',
    },
    {
      in: { price: '100', payments: '2', every: 'monthly', late: '0', other: '0', card: '12' },
      out: { 'Equivalent interest rate': '0% a year', 'Card interest on the same payments': '$0.50' },
      why: 'No fees. 50 owed for a month at 1% is 0.50.',
    },
  ],
  'car-loan': [
    {
      in: { price: '25000', deposit: '5000', fees: '0', rate: '12', years: '3', balloon: '5000', frequency: 'monthly' },
      out: { 'Monthly repayment': '$548.21', 'Loan amount': '$20,000.00', 'Total interest': '$4,735.73', 'Total cost of the car': '$29,735.73', 'Extra over the cash price': '$4,735.73' },
      why: 'The balloon is worth 5,000 / 1.01^36 = 3,494.62 today; 16,505.38 over 36 months at 1% is 548.21. x 36 + 5,000 - 20,000 = 4,735.73.',
    },
    {
      in: { price: '10000', deposit: '4800', fees: '0', rate: '0', years: '1', balloon: '0', frequency: 'weekly' },
      out: { 'Weekly repayment': '$100.00', 'Total interest': '$0.00' },
      why: '5,200 / 52 = 100.',
    },
    {
      in: { price: '5000', deposit: '5000' },
      error: 'nothing to finance',
      why: 'The deposit equals the price.',
    },
    {
      in: { price: '10000', deposit: '5000', fees: '0', balloon: '5000' },
      error: 'smaller than the loan',
      why: 'The balloon equals the 5,000 loan.',
    },
  ],
  'debt-consolidation': [
    {
      in: { balance1: '2000', rate1: '24', pay1: '100', balance2: '0', balance3: '0', rate: '12', fee: '100', years: '1' },
      out: { 'One loan would': 'Save $340.76', 'New monthly repayment': '$186.58', 'What you pay each month now': '$100.00', 'Interest left on current debts': '$579.75', 'Interest and fees on the new loan': '$238.99', 'Current debts cleared in': '2 years 2 months', 'New loan cleared in': '1 year' },
      why: 'A separate run at 2% a month clears 2,000 in 26 payments with 579.75 interest. 2,100 over 12 months at 1% is 186.58, or 2,238.99 in all.',
    },
    {
      in: { balance1: '2000', rate1: '24', pay1: '100', balance2: '0', balance3: '0', rate: '12', fee: '100', years: '5' },
      out: { 'One loan would': 'Cost $223.05 more', 'New monthly repayment': '$46.71' },
      why: '2,100 over 60 months at 1% is 46.71, or 2,802.80 in all. 802.80 - 579.75 = 223.05.',
    },
    {
      in: { balance1: '2000', rate1: '24', pay1: '40', balance2: '0', balance3: '0', rate: '12', fee: '100' },
      error: 'more than $40.00 a month',
      why: 'Interest alone is 2,000 x 2% = 40.',
    },
    {
      in: { balance1: '0', rate1: '24', pay1: '100', balance2: '0', balance3: '0', rate: '12', fee: '100' },
      error: 'at least one debt',
      why: 'Nothing is owed.',
    },
  ],
  'net-worth': [
    {
      in: { home: '800000', kiwisaver: '50000', savings: '10000', investments: '20000', vehicles: '20000', mortgage: '400000', student: '20000', cards: '5000' },
      out: { 'Net worth': '$475,000', 'What you own': '$900,000', 'What you owe': '$425,000', 'Net worth without property': '$75,000', 'Debt as a share of what you own': '47.2%' },
      why: '900,000 - 425,000 = 475,000. Without property: 100,000 - 25,000. 425 / 900 = 47.2%.',
    },
    {
      in: { home: '0', kiwisaver: '0', savings: '0', investments: '0', vehicles: '0', mortgage: '0', student: '15000', cards: '0' },
      out: { 'Net worth': '-$15,000', 'Debt as a share of what you own': 'Nothing owned entered' },
      why: 'Only a student loan.',
    },
  ],
  'lotto-money-invested': [
    {
      in: { spend: '14', game: 'lotto', growth: '5.2', years: '10' },
      out: { 'Invested instead': '$9,476', 'Spent on tickets': '$7,280', 'Growth you miss out on': '$2,196', 'Lines each week': '20', 'Chance of the top prize over that time': 'About 1 in 370' },
      why: '14 a week for 520 weeks, growing at 1.052^(1/52) a week, is 9,476.30. 20 lines x 520 = 10,400 lines at 1 in 3,838,380 is about 1 in 370.',
    },
    {
      in: { spend: '15', game: 'powerball', growth: '0', years: '10' },
      out: { 'Invested instead': '$7,800', 'Lines each week': '10', 'Chance of the top prize over that time': 'About 1 in 10,335' },
      why: '15 x 520 = 7,800. 5,200 lines at 1 in 53,737,320 is about 1 in 10,335.',
    },
    {
      in: { spend: '1', game: 'powerball' },
      out: { 'Lines each week': '0', 'Chance of the top prize over that time': 'No full line at that spend' },
      why: 'A Powerball line is 1.50, more than 1.',
    },
  ],
  cagr: [
    {
      in: { start: '500000', end: '1000000', years: '10' },
      out: { 'Annual growth rate': '7.18% a year', 'Total growth': '100%', 'Change in value': '$500,000.00', 'Times the start': '2 x', 'Simple average': '10% a year' },
      why: 'The tenth root of 2 is 1.07177.',
    },
    {
      in: { start: '100', end: '0', years: '2' },
      out: { 'Annual growth rate': '-100% a year', 'Change in value': '-$100.00' },
      why: 'Everything was lost.',
    },
  ],
  'currency-converter': [
    {
      in: { direction: 'from', currency: 'AUD', amount: '1000', rate: '0.9', margin: '3', fee: '10' },
      out: { 'You get': 'AUD 864.27', 'At the market rate with no costs': 'AUD 900.00', 'Margin and fees cost you': '$39.70', 'Cost as a share of the amount': '3.97%', 'Rate you really get': '1 NZD = 0.8643 AUD' },
      why: '(1,000 - 10) x 0.97 = 960.30, x 0.9 = 864.27. 1,000 - 960.30 = 39.70.',
    },
    {
      in: { direction: 'to', currency: 'AUD', amount: '900', rate: '0.9', margin: '3', fee: '10' },
      out: { 'You get': '$960.00', 'At the market rate with no costs': '$1,000.00', 'Margin and fees cost you': '$40.00', 'Rate you really get': '1 NZD = 0.9375 AUD' },
      why: '900 / 0.9 = 1,000; x 0.97 = 970, less 10. 900 / 960 = 0.9375.',
    },
    {
      in: { amount: '10', fee: '10' },
      error: 'fee is more than',
      why: 'The fee takes the whole amount.',
    },
    {
      in: { currency: 'JPY', rate: '0.85' },
      error: 'far more than 0.85 JPY',
      why: 'The Australian dollar rate left in place for yen would be about 100 times out.',
    },
    {
      in: { currency: 'USD', rate: '90' },
      error: 'far less than 90 USD',
      why: 'A yen rate left in place for US dollars.',
    },
  ],
  'gold-silver-value': [
    {
      in: { metal: 'gold', weight: '10', unit: 'g', gold: '750', goldSpot: '6000', offer: '80' },
      out: { 'Metal value': '$1,446.78', 'Likely offer': '$1,157.43', 'Pure gold': '7.5 g', 'Value per gram as it is': '$144.68' },
      why: '10 g x 75% = 7.5 g = 0.241131 troy oz, x 6,000 = 1,446.78.',
    },
    {
      in: { metal: 'silver', weight: '2', unit: 'oz', silver: '925', silverSpot: '50', offer: '100' },
      out: { 'Metal value': '$84.31', 'Pure silver': '52.45 g', 'Value per gram as it is': '$1.49' },
      why: '2 x 28.3495 x 0.925 = 52.45 g = 1.6862 troy oz, x 50 = 84.31.',
    },
  ],
  'savings-rate': [
    {
      in: { income: '80000', spending: '50000', invested: '100000', growth: '4', draw: '4' },
      out: { 'Savings rate': '37.5%', 'Saved each year': '$30,000', 'Independence target': '$1,250,000', 'Time to get there': '21 years 10 months' },
      why: '30 / 80 = 37.5%. 50,000 / 4% = 1,250,000. 100,000 x 1.04^n + 30,000 x (1.04^n - 1) / 0.04 reaches it at n = 21.82.',
    },
    {
      in: { income: '50000', spending: '10000', invested: '250000', draw: '4' },
      out: { 'Independence target': '$250,000', 'Time to get there': 'Already there' },
      why: '10,000 / 4% = 250,000, already invested.',
    },
    {
      in: { income: '80000', spending: '80000', invested: '0' },
      out: { 'Savings rate': '0%', 'Time to get there': 'Not on these numbers' },
      why: 'Nothing saved and nothing invested.',
    },
  ],
};
export default cases;
