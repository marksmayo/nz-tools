import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'gst-calculator': [
    {
      in: { amount: '230', mode: 'inclusive' },
      out: { GST: '$30.00', 'Price before GST': '$200.00', 'Price including GST': '$230.00' },
      why: '230 x 3 / 23 = 30.',
    },
    {
      in: { amount: '100', mode: 'exclusive' },
      out: { GST: '$15.00', 'Price including GST': '$115.00' },
      why: '15% of 100.',
    },
    {
      in: { amount: '45', mode: 'gst' },
      out: { 'Price before GST': '$300.00', 'Price including GST': '$345.00' },
      why: '45 / 0.15 = 300.',
    },
  ],
  'gst-return': [
    {
      in: { sales: '34500', zero: '0', purchases: '11500', debit: '0', credit: '0' },
      out: { Result: '$3,000.00 to pay', 'GST collected on sales': '$4,500.00', 'GST credit on purchases': '$1,500.00' },
      why: '34,500 x 3/23 = 4,500 less 11,500 x 3/23 = 1,500.',
    },
    {
      in: { sales: '23000', zero: '11500', purchases: '23000', debit: '100', credit: '50' },
      out: { Result: '$1,450.00 refund', 'GST collected on sales': '$1,600.00', 'GST credit on purchases': '$3,050.00' },
      why: '11,500 x 3/23 + 100 = 1,600; 3,000 + 50 = 3,050.',
    },
    {
      in: { sales: '100', zero: '200' },
      error: 'cannot be higher',
      why: 'Zero-rated sales are more than all sales.',
    },
  ],
  'gst-registration-check': [
    {
      in: { past: '42000', monthly: '4200', growth: '0' },
      out: { 'Do you need to register?': 'Not yet', 'Expected in the next 12 months': '$50,400', 'Room left under the limit': '$9,600', 'Average month that reaches the limit': '$5,000' },
      why: '4,200 x 12 = 50,400, which is 9,600 under 60,000.',
    },
    {
      in: { past: '42000', monthly: '5000', growth: '2' },
      out: { 'Do you need to register?': 'Yes, register now', 'Expected in the next 12 months': '$67,060', 'Room left under the limit': '$0' },
      why: '5,000 growing 2% a month sums to about 67,060 over 12 months.',
    },
    {
      in: { past: '70000', monthly: '4000', growth: '0' },
      out: { 'Do you need to register?': 'Probably, check with Inland Revenue', 'Expected in the next 12 months': '$48,000' },
      why: 'Past year over the limit, next year 48,000 under it.',
    },
  ],
  'sole-trader-tax': [
    {
      in: { income: '95000', expenses: '15000', levy: '0.77', fullTime: 'true', loan: 'false' },
      out: { 'Tax and levies for the year': '$18,294', 'Share of profit': '22.9%', 'Left for you': '$61,707', 'Put aside each month': '$1,524', Profit: '$80,000' },
      why: 'Tax 15,650.50 + 1,900 x 33% = 16,277.50; ACC 1,400; work levies 616; total 18,293.50.',
    },
    {
      in: { income: '30000', expenses: '0', levy: '0.77', fullTime: 'true', loan: 'true' },
      out: { 'Tax and levies for the year': '$6,135', 'Share of profit': '20.5%', 'Left for you': '$23,865' },
      why: 'Tax 1,638 + 14,400 x 17.5% = 4,158; levies on the 50,501 minimum x 2.52% = 1,272.63; loan 5,872 x 12% = 704.64.',
    },
    {
      in: { income: '20000', expenses: '0', levy: '0.77', fullTime: 'false', loan: 'false' },
      out: { 'Tax and levies for the year': '$2,912' },
      why: 'Part time: tax 1,638 + 770 = 2,408 and levies on actual profit, 20,000 x 2.52% = 504.',
    },
    {
      in: { income: '5000', expenses: '15000', levy: '0.77', fullTime: 'true', loan: 'false' },
      error: 'no profit to tax',
      why: 'Expenses of 15,000 are more than income.',
    },
  ],
  'provisional-tax': [
    {
      in: { rit: '18000', basis: 'last', year: '2027', instalments: 'three' },
      out: { 'Provisional tax for the year': '$18,900.00', 'Each instalment': '$6,300.00', 'First instalment due': 'Friday, 28 August 2026', 'Last instalment due': 'Friday, 7 May 2027' },
      why: '18,000 x 1.05 = 18,900 / 3. Dates are both Fridays.',
    },
    {
      in: { rit: '10000', basis: 'before', year: '2028', instalments: 'two' },
      out: { 'Provisional tax for the year': '$11,000.00', 'Each instalment': '$5,500.00', 'First instalment due': 'Thursday, 28 October 2027', 'Last instalment due': 'Monday, 8 May 2028' },
      why: '10,000 x 1.10 / 2. 7 May 2028 is a Sunday, so Monday 8 May.',
    },
    {
      in: { rit: '5000', basis: 'last', year: '2027' },
      out: { 'Provisional tax for the year': '$0.00', 'Each instalment': '$0.00' },
      why: '5,000 is not over the 5,000 threshold.',
    },
  ],
  'tax-set-aside': [
    {
      in: { invoice: '2000', profit: '40000', costs: '10', wages: '0', levy: '0.77', gst: 'false', loan: 'false' },
      out: { 'Put aside from this invoice': '$311.22', 'For tax and levies': '$311.22', 'For GST': '$0.00', 'Share of the invoice before GST': '15.6%', 'Left after tax and costs': '$1,488.78' },
      why: 'Tax 5,908 + ACC 700 + work levy 308 = 6,916 / 40,000 = 17.29% of 1,800.',
    },
    {
      in: { invoice: '2000', profit: '20000', costs: '0', wages: '60000', levy: '0.77', gst: 'true', loan: 'true' },
      out: { 'Put aside from this invoice': '$1,196.10', 'For tax and levies': '$896.10', 'For GST': '$300.00' },
      why: 'Tax on 80,000 less 60,000 = 16,277.50 - 10,220.50 = 6,057; ACC 350, work 154, loan 2,400: 8,961 / 20,000 = 44.805%.',
    },
  ],
  'company-vs-sole-trader': [
    {
      in: { profit: '150000', salary: '80000', costs: '1500', rest: 'keep' },
      out: { 'Company compared with sole trader': '$2,420 better off', 'Tax as a sole trader': '$39,378', 'Total tax with a company': '$35,458', 'In your pocket as a sole trader': '$110,623', 'In your pocket with a company': '$63,723', 'Left in the company': '$49,320' },
      why: 'Sole: 15,650.50 + 71,900 x 33% = 39,377.50. Company: 68,500 x 28% = 19,180 + 16,277.50 = 35,457.50. 39,377.50 - 35,457.50 - 1,500 = 2,420.',
    },
    {
      in: { profit: '150000', salary: '80000', costs: '1500', rest: 'dividend' },
      out: { 'Company compared with sole trader': '$1,005 worse off', 'Total tax with a company': '$38,883', 'In your pocket with a company': '$109,618', 'Left in the company': '$0' },
      why: 'All 148,500 ends up taxed at personal rates: 39,377.50 - 495 = 38,882.50. Saves 495 but costs 1,500.',
    },
    {
      in: { profit: '51500', salary: '0', costs: '1500', rest: 'dividend' },
      out: { 'Total tax with a company': '$14,000', 'In your pocket with a company': '$36,000' },
      why: '50,000 x 28% = 14,000 is more than personal tax of 7,658, and with no salary there is no other tax for the extra credit to reduce.',
    },
    {
      in: { profit: '150000', salary: '149000', costs: '1500', rest: 'keep' },
      error: 'more than the profit',
      why: '149,000 + 1,500 is over 150,000.',
    },
    {
      in: { profit: '60000', salary: '40000', costs: '1500', rest: 'dividend' },
      out: { 'Company compared with sole trader': '$1,050 worse off', 'Total tax with a company': '$9,771' },
      why: 'Personal tax on 58,500 is 8,270.50 + 5,000 x 30% = 9,770.50, more than the 5,180 of company tax, so all the credits are used. Sole trader tax is 10,220.50: saves 450, costs 1,500.',
    },
  ],
  'home-office-claim': [
    {
      in: { office: '12', home: '120', use: '100', premises: '28000', running: '6000', rate: '57.3' },
      out: { 'Largest claim for the year': '$3,487.60', 'Method that gives it': 'Square metre rate', 'Square metre rate claim': '$3,487.60', 'Actual cost claim': '$3,400.00', 'Work share of the house': '10%' },
      why: '12 x 57.30 = 687.60 + 10% of 28,000 = 3,487.60; 10% of 34,000 = 3,400.',
    },
    {
      in: { office: '12', home: '120', use: '50', premises: '28000', running: '10000', rate: '57.3' },
      out: { 'Largest claim for the year': '$1,900.00', 'Method that gives it': 'Actual costs', 'Square metre rate claim': '$1,743.80', 'Work share of the house': '5%' },
      why: '6 x 57.30 + 5% of 28,000 = 1,743.80; 5% of 38,000 = 1,900.',
    },
    {
      in: { office: '130', home: '120', use: '100', premises: '28000', running: '6000', rate: '57.3' },
      error: 'cannot be bigger',
      why: '130 m² does not fit in 120 m².',
    },
  ],
  'vehicle-km-claim': [
    {
      in: { type: 'petrol', total: '18000', business: '9000' },
      out: { 'Claim for the year': '$9,140.00', 'Business share': '50%', 'Tier 1 part': '$8,400.00', 'Tier 2 part': '$740.00', 'Rates used': '$1.20 then $0.37 a km' },
      why: 'Half of 14,000 x 1.20 = 8,400; half of 4,000 x 0.37 = 740.',
    },
    {
      in: { type: 'electric', total: '10000', business: '2500' },
      out: { 'Claim for the year': '$3,050.00', 'Business share': '25%', 'Tier 2 part': '$0.00' },
      why: 'All tier 1: 2,500 x 1.22 = 3,050.',
    },
    {
      in: { total: '100', business: '200' },
      error: 'more than the total',
      why: '200 business km out of 100.',
    },
  ],
  'depreciation': [
    {
      in: { cost: '6000', dv: '50', sl: '40', months: '12', years: '6' },
      out: { 'First year, diminishing value': '$3,000.00', 'First year, straight line': '$2,400.00', 'Left at the end, diminishing value': '$93.75', 'Left at the end, straight line': '$0.00', 'Years shown': '6 years' },
      why: '6,000 / 2^6 = 93.75. Straight line is used up in 2.5 years.',
    },
    {
      in: { cost: '10000', dv: '20', sl: '10', months: '6', years: '2' },
      out: { 'First year, diminishing value': '$1,000.00', 'First year, straight line': '$500.00', 'Left at the end, diminishing value': '$7,200.00', 'Left at the end, straight line': '$8,500.00' },
      why: 'Half a year first: 1,000 then 20% of 9,000 = 1,800; 500 then 1,000.',
    },
  ],
  'low-value-asset': [
    {
      in: { price: '1099', quantity: '1', registered: 'true', boost: 'true', dv: '50', months: '6', tax: '28.0' },
      out: { 'What you can do': 'Write it off in full this year', 'Claim this year': '$955.65', 'Tax saved this year': '$267.58', 'Cost that counts': '$955.65', 'Left to claim later': '$0.00' },
      why: '1,099 / 1.15 = 955.65, under 1,000; x 28% = 267.58.',
    },
    {
      in: { price: '2300', quantity: '1', registered: 'true', boost: 'true', dv: '50', months: '6', tax: '28.0' },
      out: { 'What you can do': 'Depreciate it over its life', 'Claim this year': '$800.00', 'Tax saved this year': '$224.00', 'Cost that counts': '$2,000.00', 'Left to claim later': '$1,200.00' },
      why: '20% of 2,000 = 400, plus 1,600 x 50% x 6/12 = 400.',
    },
    {
      in: { price: '300', quantity: '5', registered: 'false', boost: 'false', dv: '40', months: '12', tax: '33.0' },
      out: { 'What you can do': 'Depreciate it over its life', 'Claim this year': '$600.00', 'Tax saved this year': '$198.00', 'Left to claim later': '$900.00' },
      why: 'Five chairs count as 1,500; 40% = 600; x 33% = 198.',
    },
    {
      in: { price: '1150', quantity: '1', registered: 'true', boost: 'true', dv: '50', months: '6', tax: '28.0' },
      out: { 'What you can do': 'Write it off in full this year', 'Cost that counts': '$1,000.00' },
      why: '1,150 / 1.15 is exactly 1,000, still within the limit.',
    },
  ],
  'investment-boost': [
    {
      in: { cost: '60000', dv: '30', months: '12', business: '100', tax: '28.0' },
      out: { 'Extra tax saved in the first year': '$2,352.00', 'Investment Boost deduction': '$12,000.00', 'Total first year deduction': '$26,400.00', 'First year deduction without the boost': '$18,000.00', 'Total tax saved in the first year': '$7,392.00' },
      why: '12,000 + 30% of 48,000 = 26,400 against 18,000; 8,400 x 28% = 2,352.',
    },
    {
      in: { cost: '100000', dv: '0', months: '3', business: '50', tax: '33.0' },
      out: { 'Extra tax saved in the first year': '$3,300.00', 'Investment Boost deduction': '$10,000.00', 'First year deduction without the boost': '$0.00' },
      why: '20% of the 50,000 business share, x 33%.',
    },
  ],
  'fbt-vehicle': [
    {
      in: { value: '60000', basis: 'cost', days: '90', paid: '0', rate: '63.93' },
      out: { 'FBT for the quarter': '$1,917.90', 'Taxable value': '$3,000.00', 'Same every quarter for a year': '$7,671.60', 'FBT saved for each day it is unavailable': '$21.31' },
      why: '5% of 60,000 = 3,000 x 63.93% = 1,917.90; / 90 = 21.31.',
    },
    {
      in: { value: '30000', basis: 'book', days: '45', paid: '2000', rate: '63.93' },
      out: { 'FBT for the quarter': '$0.00', 'Taxable value': '$0.00', 'FBT saved for each day it is unavailable': '$0.00' },
      why: '9% of 30,000 x 45/90 = 1,350, less than the 2,000 contribution.',
    },
    {
      in: { value: '20000', basis: 'boosted', days: '90', paid: '0', rate: '49.25' },
      out: { 'FBT for the quarter': '$1,019.48', 'Taxable value': '$2,070.00' },
      why: '10.35% of 20,000 = 2,070 x 49.25% = 1,019.475.',
    },
    {
      in: { value: '2000', basis: 'book', days: '90', paid: '0', rate: '63.93' },
      out: { 'FBT for the quarter': '$479.46', 'Taxable value': '$749.97' },
      why: 'Below the minimum book value of 8,333: x 9% = 749.97 x 63.93% = 479.46.',
    },
    {
      in: { value: '2000', basis: 'boosted', days: '90', paid: '0', rate: '63.93' },
      out: { 'FBT for the quarter': '$484.15' },
      why: 'The minimum after Investment Boost is 7,317: x 10.35% x 63.93% = 484.15.',
    },
  ],
  'contractor-day-rate': [
    {
      in: { net: '75372.5', expenses: '8000', levy: '0.77', off: '7', billable: '25' },
      out: { 'Hourly rate, plus GST': '$96.68', 'Hourly rate, including GST': '$111.19', 'Rate for an 8 hour day, plus GST': '$773.48', 'Amount to bill a year': '$108,770', 'Billable hours a year': '1,125' },
      why: 'Profit of 100,000 nets 100,000 - 22,877.50 - 1,750 = 75,372.50. Add 770 and 8,000 over 45 x 25 hours.',
    },
    {
      in: { net: '41467', expenses: '0', levy: '0', off: '2', billable: '40' },
      out: { 'Hourly rate, plus GST': '$25.00', 'Hourly rate, including GST': '$28.75', 'Amount to bill a year': '$50,000' },
      why: '50,000 - tax 7,658 - ACC 875 = 41,467; over 2,000 hours is 25.',
    },
  ],
  'profit-margin': [
    {
      in: { cost: '40', from: 'price', price: '69' },
      out: { Margin: '33.3%', Markup: '50%', 'Profit on each sale': '$20.00', 'Price before GST': '$60.00', 'Price including GST': '$69.00' },
      why: '69 / 1.15 = 60; 20 / 60 and 20 / 40.',
    },
    {
      in: { cost: '40', from: 'margin', margin: '50' },
      out: { Markup: '100%', 'Price before GST': '$80.00', 'Price including GST': '$92.00' },
      why: 'Half the price is profit, so 40 / 0.5 = 80.',
    },
    {
      in: { cost: '40', from: 'markup', markup: '-50' },
      out: { Margin: '-100%', Markup: '-50%', 'Profit on each sale': '-$20.00', 'Price before GST': '$20.00' },
      why: 'Selling at 20 loses 20, which is 100% of the price.',
    },
  ],
  'break-even': [
    {
      in: { fixed: '6000', price: '50', variable: '20', expected: '260' },
      out: { 'Sales needed a month': '200', 'Income needed a month': '$10,000.00', 'Sales needed each day, 21 trading days': '10', 'Profit at the sales you expect': '$1,800.00', 'Room before you lose money': '23.1%' },
      why: '6,000 / 30 = 200; 200 / 21 = 9.5, so 10; 260 x 30 - 6,000 = 1,800; 60 / 260 = 23.1%.',
    },
    {
      in: { fixed: '1000', price: '20', variable: '20', expected: '10' },
      error: 'lose money on every sale',
      why: 'Nothing is left from each sale to cover fixed costs.',
    },
  ],
  'retail-price-gst': [
    {
      in: { wholesale: '18', units: '50', freight: '100', loss: '5', margin: '45', round: 'ninetyNine' },
      out: { 'Shelf price including GST': '$44.99', 'Landed cost of each item sold': '$21.05', 'Price before rounding': '$44.02', 'Gross profit on each sale': '$18.07', 'Margin after rounding': '46.2%' },
      why: '(18 + 2) / 0.95 = 21.05; / 0.55 x 1.15 = 44.02, up to 44.99; 39.12 - 21.05 = 18.07.',
    },
    {
      in: { wholesale: '8', units: '10', freight: '20', loss: '0', margin: '50', round: 'none' },
      out: { 'Shelf price including GST': '$23.00', 'Landed cost of each item sold': '$10.00', 'Margin after rounding': '50%' },
      why: '8 + 2 = 10; / 0.5 = 20; x 1.15 = 23.',
    },
    {
      in: { wholesale: '18', units: '50', freight: '100', loss: '5', margin: '45', round: 'dollar' },
      out: { 'Shelf price including GST': '$45.00' },
      why: '44.02 rounds up to 45.',
    },
  ],
  'hospitality-menu-price': [
    {
      in: { items: 'Beef patty, 2.80\nBun, 0.90\nCheese and salad, 1.30\nFries, $1.00', waste: '5', target: '30', price: '24' },
      out: { 'Menu price for your target': '$24.21', 'Cost of one serve': '$6.32', 'Food cost at your price': '30.3%', 'Left after food and GST at your price': '$14.55' },
      why: '6.00 / 0.95 = 6.32; / 30% x 1.15 = 24.21; 24 / 1.15 = 20.87.',
    },
    {
      in: { items: 'Tart, apple, 2.50', waste: '0', target: '25', price: '11.5' },
      out: { 'Menu price for your target': '$11.50', 'Cost of one serve': '$2.50', 'Food cost at your price': '25%', 'Left after food and GST at your price': '$7.50' },
      why: '2.50 / 25% = 10, + GST = 11.50.',
    },
    {
      in: { items: 'Water, 0' },
      error: 'cost above $0',
      why: 'Nothing to work from.',
    },
    {
      in: { items: 'Beef patty' },
      error: 'Could not read "Beef patty"',
      why: 'The line has no cost.',
    },
    {
      in: { items: 'Beef, lots' },
      error: 'Could not read "Beef, lots"',
      why: 'The cost is not a number.',
    },
    {
      in: { items: 'Beef,' },
      error: 'Could not read "Beef,"',
      why: 'The cost was left blank.',
    },
  ],
  'invoice-due-date': [
    {
      in: { date: '2026-12-28', terms: 'twentieth', shift: 'false' },
      out: { 'Due date': 'Wednesday, 20 January 2027', 'Time to pay': '23 days', 'Overdue from': 'Thursday, 21 January 2027' },
      why: 'The 20th of the next month is 20 January; 3 days left in December + 20.',
    },
    {
      in: { date: '2026-12-18', terms: 'days', days: '14', shift: 'true' },
      out: { 'Due date': 'Tuesday, 5 January 2027', 'Time to pay': '18 days' },
      why: '18 December + 14 = 1 January. 1 Jan is a holiday, 2 and 3 a weekend, 4 the observed second holiday, so Tuesday 5.',
    },
    {
      in: { date: '2027-01-31', terms: 'monthEnd', shift: 'false' },
      out: { 'Due date': 'Sunday, 28 February 2027', 'Time to pay': '28 days' },
      why: 'The end of the month after January is 28 February 2027.',
    },
    {
      in: { date: '2040-01-31', terms: 'days', days: '7', shift: 'true' },
      error: '2022 to 2035',
      why: 'Holiday dates are only set to 2035.',
    },
    {
      in: { date: '2020-01-31', terms: 'days', days: '7', shift: 'true' },
      error: '2022 to 2035',
      why: 'Before the first year covered.',
    },
    {
      in: { date: '2028-11-20', terms: 'monthEnd', shift: 'true' },
      out: { 'Due date': 'Wednesday, 3 January 2029' },
      why: '31 December 2028 is a Sunday, and Monday 1 and Tuesday 2 January 2029 are the New Year holidays.',
    },
  ],
  'late-payment-interest': [
    {
      in: { amount: '3650', due: '2026-10-20', paid: '2026-12-28', rate: '10', fee: '20' },
      out: { 'Interest owed': '$69.00', 'Total to collect': '$3,739.00', 'Overdue by': '69 days', 'Interest for each extra day': '$1.00' },
      why: '3,650 x 10% / 365 = 1 a day; 11 + 30 + 28 = 69 days; plus a 20 fee.',
    },
    {
      in: { amount: '3650', due: '2026-12-30', paid: '2026-12-28', rate: '10', fee: '20' },
      out: { 'Interest owed': '$0.00', 'Total to collect': '$3,650.00', 'Overdue by': '0 days' },
      why: 'Paid two days early, so no interest and no fee.',
    },
  ],
  'cash-flow-runway': [
    {
      in: { cash: '40000', income: '12000', costs: '18000', growth: '0', costGrowth: '0' },
      out: { 'Your cash lasts': '6 full months', 'First month, in minus out': '-$6,000', 'Lowest balance': '-$2,000 at month 7', 'Extra needed to stay above zero': '$2,000' },
      why: '6,000 a month: 4,000 left after month 6, -2,000 after month 7.',
    },
    {
      in: { cash: '10000', income: '9000', costs: '10000', growth: '10', costGrowth: '0' },
      out: { 'Your cash lasts': 'At least 60 months', 'Lowest balance': '$8,900 at month 2', 'Extra needed to stay above zero': '$0' },
      why: 'Month 1: -1,000 to 9,000. Month 2: income 9,900, -100 to 8,900. Month 3: 10,890, so it climbs from there.',
    },
  ],
  'eftpos-fees': [
    {
      in: { sales: '40000', share: '70', fee: '1.2', fixed: '0', average: '35', terminal: '45' },
      out: { 'Card costs a month': '$381.00', 'Card costs a year': '$4,572', 'Real cost of card sales': '1.36%', 'Break-even card surcharge': '1.38%', 'Price rise on everything instead': '0.96%' },
      why: '28,000 x 1.2% + 45 = 381. 381 / 28,000 = 1.361%; / 0.988 = 1.377%; 381 / 39,664 = 0.961%.',
    },
    {
      in: { sales: '10000', share: '100', fee: '2', fixed: '0.2', average: '50', terminal: '0' },
      out: { 'Card costs a month': '$240.00', 'Real cost of card sales': '2.4%', 'Break-even card surcharge': '2.45%', 'Price rise on everything instead': '2.45%' },
      why: '200 + 200 sales x 0.20 = 240; with only card sales the surcharge and price rise match: 240 / 9,800.',
    },
  ],
  'quote-builder': [
    {
      in: { items: 'Labour, 16, 65\nTimber, 24, 18.50\nFixings, 1, 85', markup: '20', contingency: '5', discount: '0', deposit: '30' },
      out: { 'Quote total including GST': '$2,273.48', 'Total before GST': '$1,976.94', GST: '$296.54', 'Deposit to ask for': '$682.04', 'Profit if contingency is not used': '$407.94 (20.6% margin)' },
      why: '1,040 + 444 + 85 = 1,569 x 1.2 x 1.05 = 1,976.94; x 1.15 = 2,273.48; profit 407.94.',
    },
    {
      in: { items: 'Job, 1, 1000', markup: '0', contingency: '0', discount: '100', deposit: '50' },
      out: { 'Quote total including GST': '$1,035.00', 'Deposit to ask for': '$517.50', 'Profit if contingency is not used': '-$100.00 (-11.1% margin)' },
      why: '900 x 1.15 = 1,035; sold 100 under cost, 100 / 900 = 11.1%.',
    },
    {
      in: { items: 'Labour, 16, 65\nTimber, 24, 18.50\nFixings, 1, 85', markup: '20', contingency: '5', discount: '5000', deposit: '30' },
      error: 'comes to nothing',
      why: 'The discount is bigger than the quote.',
    },
  ],
  'import-duty-gst': [
    {
      in: { goods: '1400', freight: '150', duty: '0', charges: '59.58' },
      out: { 'Landed cost': '$1,842.08', 'To pay at the border': '$292.08', GST: '$232.50', Duty: '$0.00', 'Tax and charges on top of the goods price': '20.9%' },
      why: '1,550 x 15% = 232.50 + 59.58 = 292.08.',
    },
    {
      in: { goods: '500', freight: '50', duty: '10', charges: '59.58' },
      out: { 'Landed cost': '$632.50', 'To pay at the border': '$0.00', GST: '$82.50', Duty: '$0.00' },
      why: 'Under 1,000: only GST at the checkout, 550 x 15% = 82.50.',
    },
    {
      in: { goods: '2000', freight: '0', duty: '10', charges: '100' },
      out: { 'Landed cost': '$2,630.00', 'To pay at the border': '$630.00', GST: '$330.00', Duty: '$200.00' },
      why: 'Duty 200, GST 15% of 2,200 = 330, charges 100.',
    },
  ],
  'business-loan-cost': [
    {
      in: { loan: '50000', rate: '11', years: '5', frequency: 'monthly', fee: '500', tax: '28.0' },
      out: { 'Monthly repayment': '$1,087.12', 'Interest and fees': '$15,727.27', 'Tax saved': '$4,403.64', 'Cost after tax': '$11,323.63', 'Interest rate after tax, before fees': '7.92%' },
      why: 'Found by simulating 60 months at 11%/12 until the balance is nil: 1087.1212 a month. 28% of the cost comes back as tax.',
    },
    {
      in: { loan: '12000', rate: '0', years: '2', frequency: 'monthly', fee: '100', tax: '33.0' },
      out: { 'Monthly repayment': '$500.00', 'Interest and fees': '$100.00', 'Tax saved': '$33.00', 'Cost after tax': '$67.00', 'Interest rate after tax, before fees': '0%' },
      why: 'No interest: 12,000 / 24 = 500; the 100 fee costs 67 after 33% tax.',
    },
  ],
};
export default cases;
