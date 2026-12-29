import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'house-deposit-saver': [
    {
      in: { price: '600000', saved: '20000', monthly: '2000', rate: '0', growth: '0' },
      out: { 'Time to a 20% deposit': '4 years 2 months', 'Time to a 10% deposit': '1 year 8 months', 'Time to a 5% deposit': '5 months', '20% deposit at today’s price': '$120,000' },
      why: 'No growth or interest: 5%, 10% and 20% of 600,000 are 30,000, 60,000 and 120,000. From 20,000 at 2,000 a month that is 5, 20 and 50 months.',
    },
    {
      in: { price: '600000', saved: '50000', monthly: '1500', rate: '3', growth: '2' },
      out: { 'Time to a 20% deposit': '3 years 11 months', 'Time to a 10% deposit': '7 months', 'Time to a 5% deposit': 'You have it now' },
      why: 'Worked separately by stepping month by month in Python. Savings earn 0.25% a month plus 1,500, and the price grows 2% a year. 50,000 already beats 5% of 600,000.',
    },
    {
      in: { price: '1000000', saved: '0', monthly: '100', rate: '0', growth: '0' },
      out: { 'Time to a 20% deposit': 'Not within 40 years', 'Time to a 5% deposit': 'Not within 40 years' },
      why: '100 a month for 40 years is 48,000, short of even 5% of 1,000,000 (50,000).',
    },
  ],
  'first-home-buying-costs': [
    {
      in: { price: '500000', deposit: '10', legal: '2000', lim: '400', inspection: '600', valuation: '900', insurance: '2500', moving: '1000', setup: '600', missed: '2' },
      out: { 'Costs on top of the deposit': '$10,000', Deposit: '$50,000', 'Cash needed in total': '$60,000', 'Costs as a share of the price': '2%' },
      why: '2,000 + 400 + 600 + 900 + 2 x (400 + 600) + 2,500 + 1,000 + 600 = 10,000. 10% deposit is 50,000 and 10,000 / 500,000 = 2%.',
    },
    {
      in: { price: '600000', deposit: '20', legal: '1500', lim: '0', inspection: '0', valuation: '0', insurance: '0', moving: '0', setup: '0', missed: '0' },
      out: { 'Costs on top of the deposit': '$1,500', 'Cash needed in total': '$121,500', 'Costs as a share of the price': '0.25%' },
      why: 'Only the lawyer: 1,500 on 600,000 is 0.25%, and 20% is 120,000.',
    },
  ],
  'first-home-budget': [
    {
      in: { loan: '600000', kiwisaver1: '40000', kiwisaver2: '30000', savings: '50000', gift: '40000', costs: '8000', rate: '5.2', years: '30' },
      out: { 'Highest price you can pay': '$750,000', 'Deposit after costs': '$150,000', 'Deposit as a share of the price': '20%', 'KiwiSaver you can withdraw': '$68,000', 'Fortnightly repayment': '$1,519.88' },
      why: 'KiwiSaver 39,000 + 29,000 = 68,000. Deposit 68,000 + 50,000 + 40,000 - 8,000 = 150,000, plus 600,000. Repayment over 780 fortnights at 0.2%.',
    },
    {
      in: { loan: '450000', kiwisaver1: '500', kiwisaver2: '0', savings: '60000', gift: '0', costs: '10000', rate: '0', years: '30' },
      out: { 'Highest price you can pay': '$500,000', 'Deposit as a share of the price': '10%', 'KiwiSaver you can withdraw': '$0', 'Fortnightly repayment': '$576.92' },
      why: 'A balance of 500 is under the 1,000 that must stay, so nothing comes out. 60,000 - 10,000 = 50,000 on a 450,000 loan is 10%. 450,000 / 780 = 576.92.',
    },
    {
      in: { loan: '450000', kiwisaver1: '0', kiwisaver2: '0', savings: '5000', gift: '0', costs: '8000' },
      error: 'no deposit left',
      why: '5,000 of savings does not cover 8,000 of costs.',
    },
  ],
  'house-selling-costs': [
    {
      in: { price: '800000', mortgage: '300000', how: 'agent', base: '500', tier: '400000', first: '4', rest: '2', marketing: '4000', legal: '1500', prepare: '2000', breakFee: '500', moving: '1000' },
      out: { 'Cash left after selling': '$462,825', 'Total selling costs': '$37,175', 'Agent commission': '$28,175', 'Costs as a share of the price': '4.65%' },
      why: 'Commission 500 + 400,000 x 4% + 400,000 x 2% = 24,500, x 1.15 = 28,175. Other costs 9,000, total 37,175. 800,000 - 37,175 - 300,000 = 462,825.',
    },
    {
      in: { price: '500000', mortgage: '100000', how: 'private', marketing: '2000', legal: '2000', prepare: '0', breakFee: '0', moving: '1000' },
      out: { 'Cash left after selling': '$395,000', 'Total selling costs': '$5,000', 'Agent commission': '$0', 'Costs as a share of the price': '1%' },
      why: 'Selling privately has no commission: 500,000 - 5,000 - 100,000.',
    },
  ],
  'real-estate-commission': [
    {
      in: { price: '800000', base1: '500', first1: '4', tier1: '400000', rest1: '2', base2: '0', first2: '2.5', tier2: '1000000', rest2: '2.5' },
      out: { 'Agent 1 commission with GST': '$28,175.00', 'Agent 2 commission with GST': '$23,000.00', 'Cheaper agent': 'Agent 2', Difference: '$5,175.00' },
      why: 'Agent 1: 500 + 16,000 + 8,000 = 24,500, x 1.15 = 28,175. Agent 2: flat 2.5% of 800,000 = 20,000, x 1.15 = 23,000.',
    },
    {
      in: { price: '800000', base1: '500', first1: '4', tier1: '400000', rest1: '2', base2: '1500', first2: '4', tier2: '400000', rest2: '2' },
      out: { 'Cheaper agent': 'Agent 1', Difference: '$1,150.00' },
      why: 'Agent 2 adds 1,000 to the same terms, which is 1,150 with GST.',
    },
    {
      in: { price: '800000', base1: '500', first1: '4', tier1: '400000', rest1: '2', base2: '500', first2: '4', tier2: '400000', rest2: '2' },
      out: { 'Agent 2 commission with GST': '$28,175.00', 'Cheaper agent': 'Both the same', Difference: '$0.00' },
      why: 'Identical terms for both agents.',
    },
  ],
  'rent-vs-buy': [
    {
      in: { price: '700000', deposit: '140000', buying: '8000', rate: '6', years: '30', owning: '10000', rent: '600', growth: '4', inflation: '2', invest: '4', selling: '3', stay: '10' },
      out: { 'Better off after 10 years': 'Buying', 'Better by': '$106,806', 'Net position if you buy': '$536,446', 'Net position if you rent': '$429,639', 'Buying pulls ahead from': 'Year 4', 'Monthly mortgage repayment': '$3,357' },
      why: 'Worked separately by stepping month by month in Python. House grows 4% a year, and the renter invests 148,000 plus the monthly gap at 4%.',
    },
    {
      in: { price: '700000', deposit: '140000', buying: '8000', rate: '6', years: '30', owning: '10000', rent: '450', growth: '0', inflation: '2', invest: '5', selling: '3', stay: '5' },
      out: { 'Better off after 5 years': 'Renting', 'Better by': '$180,014', 'Net position if you buy': '$157,896', 'Net position if you rent': '$337,910', 'Buying pulls ahead from': 'Not in this period', 'Monthly mortgage repayment': '$3,357' },
      why: 'Worked separately by stepping month by month in Python. Cheap rent and flat house prices for 5 years.',
    },
    {
      in: { price: '200000', deposit: '80000', buying: '0', rate: '0', years: '1', owning: '0', rent: '1200', growth: '0', inflation: '0', invest: '0', selling: '0', stay: '1' },
      out: { 'Better off after 1 year': 'Buying', 'Better by': '$62,400', 'Net position if you buy': '$200,000', 'Net position if you rent': '$137,600', 'Buying pulls ahead from': 'Year 0' },
      why: 'All rates 0. Loan 120,000 over 1 year is 10,000 a month, rent 1,200 x 52 / 12 = 5,200. The renter adds 4,800 x 12 = 57,600 to 80,000. The buyer owns 200,000 outright.',
    },
    {
      in: { price: '500000', deposit: '500000' },
      error: 'less than the house price',
      why: 'A deposit equal to the price leaves no mortgage to compare.',
    },
  ],
  'rental-yield': [
    {
      in: { price: '624000', setup: '16000', rent: '600', vacant: '2', management: '10', rates: '3000', insurance: '2000', upkeep: '2000' },
      out: { 'Gross yield': '5%', 'Net yield': '3.13%', 'Rent collected a year': '$30,000', 'Running costs a year': '$10,000', 'Income before mortgage and tax': '$20,000', 'Weekly rent for a 6% gross yield': '$720' },
      why: '600 x 52 / 624,000 = 5%. Collected 600 x 50 = 30,000. Costs 10% + 3,000 + 2,000 + 2,000 = 10,000. 20,000 / 640,000 = 3.125%. 6% needs 37,440 / 52 = 720.',
    },
    {
      in: { price: '500000', setup: '0', rent: '500', vacant: '52', management: '8', rates: '3000', insurance: '2000', upkeep: '0' },
      out: { 'Gross yield': '5.2%', 'Net yield': '-1%', 'Rent collected a year': '$0' },
      why: 'Empty all year: no rent and 5,000 of costs on 500,000 is -1%, while gross yield still assumes 500 x 52 / 500,000 = 5.2%.',
    },
  ],
  'rental-cashflow': [
    {
      in: { rent: '600', weeks: '50', management: '10', loan: '400000', rate: '5', type: 'only', costs: '6600', upkeep: '3000' },
      out: { 'Weekly result': '$50.00 top-up needed', 'Yearly result': '-$2,600', 'Mortgage payments a year': '$20,000', 'Rent needed to break even': '$658 a week' },
      why: 'Rent 600 x 50 = 30,000 less 10% = 27,000. Interest 400,000 x 5% = 20,000 plus 9,600. Short 2,600, or 50 a week. Break-even 29,600 / 45 = 657.78.',
    },
    {
      in: { rent: '500', weeks: '52', management: '0', loan: '200000', rate: '0', type: 'table', years: '20', costs: '4000', upkeep: '1600' },
      out: { 'Weekly result': '$200.00 surplus', 'Yearly result': '$10,400', 'Mortgage payments a year': '$10,000', 'Rent needed to break even': '$300 a week' },
      why: 'Rent 500 x 52 = 26,000. 200,000 with no interest over 20 years is 10,000 a year, plus 5,600. Surplus 10,400 is 200 a week. 15,600 / 52 = 300.',
    },
  ],
  'bright-line-test': [
    {
      in: { bought: '2025-06-01', sold: '2026-12-15', use: 'other', inherited: 'false' },
      out: { Result: 'The bright-line test applies', 'First day outside the two years': 'Wednesday, 2 June 2027', 'Time owned': '1 year, 6 months, 14 days' },
      why: 'Two years from 1 June 2025 is 1 June 2027. 15 December 2026 is inside it. 2 June 2027 is a Wednesday.',
    },
    {
      in: { bought: '2025-06-01', sold: '2026-12-15', use: 'home', inherited: 'false' },
      out: { Result: 'The main home exclusion is likely to apply' },
      why: 'Still inside two years, but it was the main home.',
    },
    {
      in: { bought: '2025-06-01', sold: '2026-12-15', use: 'other', inherited: 'true' },
      out: { Result: 'Inherited property is generally excluded' },
      why: 'Still inside two years, but the property was inherited.',
    },
    {
      in: { bought: '2022-03-10', sold: '2026-03-12', use: 'other', inherited: 'false' },
      out: { Result: 'Outside the bright-line period', 'Time owned': '4 years, 0 months, 2 days', 'First day outside the two years': 'Monday, 11 March 2024' },
      why: 'Bought 10 March 2022 and sold 12 March 2026: four years and two days, past the two-year line of 10 March 2024.',
    },
    {
      in: { bought: '2024-08-01', sold: '2026-08-01', use: 'other', inherited: 'false' },
      out: { Result: 'The bright-line test applies' },
      why: 'The second anniversary itself is counted as inside.',
    },
    {
      in: { bought: '2022-03-10', sold: '2024-06-30' },
      error: 'on or after 1 July 2024',
      why: 'A sale agreed before 1 July 2024 falls under the older rules.',
    },
    {
      in: { bought: '2026-05-01', sold: '2026-04-01' },
      error: 'after the date you got the title',
      why: 'Nobody can sell before they own it.',
    },
  ],
  'bright-line-tax': [
    {
      in: { sale: '800000', purchase: '700000', buying: '5000', improvements: '25000', selling: '20000', share: '100', income: '70000' },
      out: { 'Estimated tax': '$16,257', 'Your share of the profit': '$50,000', 'Left after tax': '$33,743', 'Average tax rate on the profit': '32.5%', 'Total profit': '$50,000' },
      why: 'Profit 800,000 - 700,000 - 5,000 - 25,000 - 20,000 = 50,000. On top of 70,000: 8,100 at 30% + 41,900 at 33% = 2,430 + 13,827 = 16,257, or 32.5%.',
    },
    {
      in: { sale: '800000', purchase: '700000', buying: '0', improvements: '0', selling: '0', share: '50', income: '200000' },
      out: { 'Estimated tax': '$19,500', 'Your share of the profit': '$50,000', 'Average tax rate on the profit': '39%' },
      why: 'Half of a 100,000 profit is 50,000. With 200,000 of other income it is all taxed at 39%: 19,500.',
    },
    {
      in: { sale: '650000', purchase: '700000', buying: '0', improvements: '0', selling: '0', share: '100', income: '70000' },
      out: { 'Estimated tax': '$0', 'Your share of the profit': '-$50,000', 'Left after tax': '-$50,000', 'Average tax rate on the profit': '0%' },
      why: 'Sold for 50,000 less than it cost, so there is no profit to tax.',
    },
  ],
  'rates-bill-estimator': [
    {
      in: { value: '800000', local: '0.003', regional: '0.0005', fixed: '840', increase: '10' },
      out: { 'Rates for the year': '$3,640', 'Set aside each week': '$70.00', 'Each quarterly instalment': '$910.00', 'Next year with the increase': '$4,004', 'Share of the property value': '0.46%' },
      why: '800,000 x 0.003 = 2,400, x 0.0005 = 400, plus 840 fixed = 3,640. / 52 = 70, / 4 = 910, x 1.1 = 4,004, / 800,000 = 0.455%.',
    },
    {
      in: { value: '500000', local: '0.004', regional: '0', fixed: '0', increase: '0' },
      out: { 'Rates for the year': '$2,000', 'Set aside each week': '$38.46', 'Next year with the increase': '$2,000', 'Share of the property value': '0.4%' },
      why: '500,000 x 0.004 = 2,000 and nothing else, with no increase.',
    },
  ],
  'rates-rebate': [
    {
      in: { rates: '2500', income: '40000', dependants: '0', gold: 'false' },
      out: { 'Estimated rebate': '$711.25', 'Rates left to pay': '$1,788.75', 'Your income threshold': '$33,210', 'Income where the rebate runs out': '$45,690' },
      why: 'Published example at calculate.co.nz: rates 2,500, income 40,000. Two thirds of 2,340 is 1,560, less (40,000 - 33,210) / 8 = 848.75, leaves 711.25.',
    },
    {
      in: { rates: '3160', income: '45000', dependants: '2', gold: 'true' },
      out: { 'Estimated rebate': '$830.00', 'Rates left to pay': '$2,330.00', 'Your income threshold': '$47,400', 'Income where the rebate runs out': '$63,400' },
      why: 'SuperGold threshold 46,400 + 2 x 500 = 47,400 covers income of 45,000. Two thirds of 3,000 is 2,000, capped at 830.',
    },
    {
      in: { rates: '2160', income: '100000', dependants: '0', gold: 'false' },
      out: { 'Estimated rebate': '$0.00', 'Rates left to pay': '$2,160.00' },
      why: '(100,000 - 33,210) / 8 = 8,348.75, far more than two thirds of 2,000.',
    },
  ],
  'capital-gain-calculator': [
    {
      in: { paid: '480000', bought: '2016-12-15', improvements: '20000', value: '1000000', sold: '2026-12-15', inflation: '2' },
      out: { Gain: '$500,000', 'Growth in total': '100%', 'Growth per year': '7.18%', 'Real gain in today’s dollars': '$390,519', 'Real growth per year': '5.08%' },
      why: '500,000 doubles over 3,652 days (9.9986 years), so 2^(1/9.9986) - 1 a year. Cost grown at 2% is taken off for the real gain.',
    },
    {
      in: { paid: '800000', bought: '2022-03-01', improvements: '0', value: '700000', sold: '2026-03-01', inflation: '0' },
      out: { Gain: '-$100,000', 'Growth in total': '-12.5%', 'Growth per year': '-3.28%', 'Real gain in today’s dollars': '-$100,000' },
      why: 'Exactly 4 years (1,461 days). 800,000 to 700,000 is -12.5%, or 0.875^(1/4) - 1 a year. No inflation, so the real loss is the same.',
    },
    {
      in: { bought: '2026-01-01', sold: '2026-07-01' },
      error: 'at least a year apart',
      why: 'Six months apart is too short.',
    },
    {
      in: { bought: '1900-01-01', sold: '2026-01-01' },
      error: 'no more than 100 years apart',
      why: '126 years is too long for one steady growth or inflation rate.',
    },
  ],
  'house-price-growth': [
    {
      in: { value: '500000', years: '2', low: '0', middle: '10', high: '20', inflation: '10' },
      out: { 'Value at middle growth': '$605,000', 'Value at low growth': '$500,000', 'Value at high growth': '$720,000', 'Change at middle growth': '$105,000', 'Middle value in today’s buying power': '$500,000' },
      why: '500,000 x 1.1^2 = 605,000, unchanged at 0%, and x 1.2^2 = 720,000. 605,000 / 1.1^2 = 500,000 in buying power.',
    },
    {
      in: { value: '800000', years: '10', low: '-10', middle: '3', high: '3', inflation: '0' },
      out: { 'Value at middle growth': '$1,075,133', 'Value at low growth': '$278,943', 'Middle value in today’s buying power': '$1,075,133' },
      why: '1.03 multiplied by itself 10 times is 1.343916. Low is 0.9 x itself 10 times, 0.348678.',
    },
  ],
  'equity-release': [
    {
      in: { value: '1000000', loan: '500000', lvr: '80', cash: '6000', deposit: '30', costs: '6000' },
      out: { 'Usable equity': '$300,000', 'Total equity': '$500,000', 'Next property price it could cover': '$1,000,000', 'Total lending if you did that': '$1,500,000', 'LVR on your home now': '50%' },
      why: '80% of 1,000,000 = 800,000, less 500,000 = 300,000. Less 6,000 costs and plus 6,000 cash is 300,000, / 30% = 1,000,000. Lending 500,000 + 300,000 + 700,000.',
    },
    {
      in: { value: '600000', loan: '450000', lvr: '70', cash: '0', deposit: '30', costs: '0' },
      out: { 'Usable equity': '$0', 'Total equity': '$150,000', 'Next property price it could cover': '$0', 'Total lending if you did that': '$450,000', 'LVR on your home now': '75%' },
      why: '70% of 600,000 = 420,000 is less than the 450,000 owing.',
    },
  ],
  'interest-deductibility': [
    {
      in: { rent: '40000', expenses: '10000', interest: '20000', share: '100', income: '100000', losses: '0' },
      out: { 'Tax on the rental': '$3,300.00', 'Tax saved by deducting interest': '$6,600.00', 'Taxable rental profit': '$10,000', 'Loss to carry forward': '$0', 'Cash left after interest, costs and tax': '$6,700' },
      why: 'Profit 40,000 - 10,000 - 20,000 = 10,000 at 33% = 3,300. With no interest deducted 30,000 x 33% = 9,900. Cash 10,000 - 3,300.',
    },
    {
      in: { rent: '30000', expenses: '10000', interest: '30000', share: '80', income: '55000', losses: '1000' },
      out: { 'Tax on the rental': '$0.00', 'Tax saved by deducting interest': '$5,700.00', 'Taxable rental profit': '$0', 'Loss to carry forward': '$5,000', 'Cash left after interest, costs and tax': '-$10,000' },
      why: '30,000 - 10,000 - 80% of 30,000 - 1,000 = -5,000, carried forward. With no interest 19,000 is taxed at 30%: from 55,000 to 74,000 = 5,700.',
    },
  ],
  'renovation-value-add': [
    {
      in: { before: '700000', after: '800000', quote: '50000', overrun: '10', other: '5000', rate: '6', months: '6' },
      out: { 'Ahead by': '$38,200', 'Value added': '$100,000', 'Full cost': '$61,800', 'Value added per $1 spent': '$1.62', 'Return on the cost': '61.8%', 'Finished value needed to break even': '$761,800' },
      why: '50,000 x 1.1 + 5,000 = 60,000. Interest 6% for 6 months = 1,800, so 61,800. 100,000 added is 38,200 ahead, 61.8%, and 1.618 per dollar.',
    },
    {
      in: { before: '700000', after: '730000', quote: '40000', overrun: '0', other: '0', rate: '0', months: '0' },
      out: { 'Behind by': '$10,000', 'Value added per $1 spent': '$0.75', 'Return on the cost': '-25%' },
      why: '40,000 spent and 30,000 added: 10,000 behind, or -25%.',
    },
  ],
  'insurance-sum-insured': [
    {
      in: { floor: '100', rate: '4000', garage: '40', garageRate: '2000', outside: '20000', walls: '0', demolition: '5', fees: '10', gst: 'false', inflation: '10' },
      out: { 'Suggested sum insured': '$633,000', 'Building and outside work': '$500,000', 'Demolition, fees, GST and rising costs': '$132,500', 'Total per m² of house': '$6,325' },
      why: '100 x 4,000 + 40 x 2,000 + 20,000 = 500,000. 15% extras = 75,000 gives 575,000, plus 10% = 632,500, rounded up to 633,000. 632,500 / 100 = 6,325.',
    },
    {
      in: { floor: '100', rate: '3000', garage: '0', garageRate: '0', outside: '0', walls: '0', demolition: '0', fees: '0', gst: 'true', inflation: '0' },
      out: { 'Suggested sum insured': '$345,000', 'Total per m² of house': '$3,450' },
      why: '100 x 3,000 = 300,000 plus 15% GST = 345,000, already a whole thousand.',
    },
  ],
  'natural-hazards-levy': [
    {
      in: { hazard: '16', hazardCap: '300000', fire: '10.74', fireCap: '100000', contentsCap: '20000', house: '700000', contents: '100000', dwellings: '1', premium: '2000' },
      out: { 'Total levies with GST': '$700.21', 'Natural hazards levy, before GST': '$480.00', 'Fire levy on the house, before GST': '$107.40', 'Fire levy on contents, before GST': '$21.48', 'Total to pay with premium and GST': '$3,000.21', 'Levies each month': '$58.35' },
      why: 'At every cap: 480 + 107.40 + 21.48 = 608.88, x 1.15 = 700.21. With a 2,000 premium: 2,608.88 x 1.15 = 3,000.21. These are the published maximums.',
    },
    {
      in: { hazard: '16', hazardCap: '300000', fire: '10.74', fireCap: '100000', contentsCap: '20000', house: '500000', contents: '10000', dwellings: '2', premium: '0' },
      out: { 'Total levies with GST': '$1,179.37', 'Natural hazards levy, before GST': '$800.00', 'Fire levy on the house, before GST': '$214.80', 'Fire levy on contents, before GST': '$10.74' },
      why: 'Two homes insured for 500,000 are under the 600,000 cap: 500,000 x 0.16% = 800. Fire cap 200,000 gives 214.80. Contents 10,000 x 0.1074% = 10.74.',
    },
  ],
  'price-per-square-metre': [
    {
      in: { homes: 'A; $600,000; 100; 500\nB; 750000; 150 m²; 600\nC; 700,000; 70' },
      out: { 'Lowest price per m² of floor': 'B, $5,000', 'Lowest price per m² of land': 'A, $1,200', 'Average per m² of floor': '$7,000', 'Listings compared': '3' },
      why: 'A: 600,000 / 100 = 6,000 and / 500 = 1,200. B: 750,000 / 150 = 5,000 and / 600 = 1,250. C: 700,000 / 70 = 10,000, no land. Average 21,000 / 3 = 7,000.',
    },
    {
      in: { homes: 'Unit 4; 500000; 80; 0' },
      out: { 'Lowest price per m² of floor': 'Unit 4, $6,250', 'Lowest price per m² of land': 'No land areas given' },
      why: 'One unit with no land: 500,000 / 80 = 6,250.',
    },
    {
      in: { homes: 'Unit 4; 500000' },
      error: 'Could not read "Unit 4; 500000"',
      why: 'There is no floor area on this line.',
    },
    {
      in: { homes: 'A; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10\nA; 1000; 10' },
      error: 'up to 20 listings',
      why: '21 lines is over the limit of 20.',
    },
  ],
  'auction-bid-limit': [
    {
      in: { loan: '600000', cash: '200000', costs: '7000', repairs: '5000', buffer: '2', opening: '700000', step: '5000', due: '10' },
      out: { 'Walk-away price': '$772,000', 'Your last bid': '$770,000', 'Bid steps above the opening bid': '14', 'Deposit due on the day': '$77,000', 'Loan needed at your last bid': '$582,000', 'Held back as a buffer': '$16,000 (2%)' },
      why: '800,000 less 2% (16,000) = 784,000, less 7,000 and 5,000 = 772,000. From 700,000 that is 14 steps of 5,000 to 770,000. 10% is 77,000. Loan 770,000 + 12,000 - 200,000.',
    },
    {
      in: { loan: '500000', cash: '50000', costs: '0', repairs: '0', buffer: '0', opening: '550000', step: '1000', due: '10' },
      out: { 'Walk-away price': '$550,000', 'Your last bid': '$550,000', 'Bid steps above the opening bid': '0', 'Deposit due on the day': '$55,000', 'Loan needed at your last bid': '$500,000' },
      why: '550,000 with no costs, opening at 550,000: no steps left. The 55,000 deposit is more than the 50,000 of cash.',
    },
    {
      in: { loan: '500000', cash: '50000', costs: '0', repairs: '0', buffer: '0', opening: '600000', step: '1000', due: '10' },
      error: 'Your limit works out at $550,000',
      why: 'A 550,000 budget cannot open at 600,000.',
    },
  ],
  'shared-ownership': [
    {
      in: { price: '600000', share: '70', deposit: '50000', rate: '5.2', years: '30', charge: '2.6', after: '10', growth: '3' },
      out: { 'Weekly cost': '$558.53', 'Your mortgage': '$370,000', 'Weekly mortgage repayment': '$468.53', 'Weekly charge to the partner': '$90.00', 'Weekly repayment if you bought it all': '$696.47', 'Cost to buy the rest later': '$241,905', 'Partner’s share today': '$180,000' },
      why: '70% of 600,000 = 420,000 less 50,000 = 370,000 over 1,560 weeks at 0.1%. Partner holds 180,000, charged 2.6% = 90 a week. 180,000 x 1.03^10 later.',
    },
    {
      in: { price: '520000', share: '50', deposit: '0', rate: '0', years: '10', charge: '0', after: '5', growth: '0' },
      out: { 'Weekly cost': '$500.00', 'Weekly repayment if you bought it all': '$1,000.00', 'Cost to buy the rest later': '$260,000' },
      why: 'No interest: 50% of 520,000 = 260,000 less 0 over 520 weeks = 500. The other half stays at 260,000.',
    },
    {
      in: { price: '500000', share: '50', deposit: '250000' },
      error: 'already covers your share of $250,000',
      why: '50% of 500,000 is 250,000, no more than the deposit.',
    },
  ],
  'co-buying-split': [
    {
      in: { value: '800000', mortgage: '400000', selling: '0', depositA: '100000', paidA: '50000', depositB: '50000', paidB: '50000', depositC: '0', paidC: '0', method: 'deposit' },
      out: { 'Person A gets': '$225,000', 'Person B gets': '$175,000', 'Person C gets': '$0', 'Money to share': '$400,000' },
      why: '400,000 to share. Deposits of 150,000 go back first, then 250,000 splits evenly: A 225,000, B 175,000.',
    },
    {
      in: { value: '800000', mortgage: '400000', selling: '0', depositA: '100000', paidA: '50000', depositB: '50000', paidB: '50000', depositC: '0', paidC: '0', method: 'total' },
      out: { 'Person A gets': '$240,000', 'Person B gets': '$160,000', 'Money to share': '$400,000' },
      why: 'A put in 150,000 of 250,000 (60%), B 100,000 (40%).',
    },
    {
      in: { method: 'deposit', value: '500000', mortgage: '420000', selling: '4', depositA: '60000', paidA: '1000', depositB: '40000', paidB: '1000', depositC: '20000', paidC: '1000' },
      out: { 'Person A gets': '$30,000', 'Person B gets': '$20,000', 'Person C gets': '$10,000', 'Money to share': '$60,000' },
      why: '500,000 less 4% and 420,000 leaves 60,000. Deposits were 120,000, so each gets half back: 30,000, 20,000 and 10,000.',
    },
    {
      in: { method: 'deposit', value: '500000', mortgage: '400000', selling: '0', depositA: '0', paidA: '30000', depositB: '0', paidB: '10000', depositC: '0', paidC: '0' },
      out: { 'Person A gets': '$75,000', 'Person B gets': '$25,000' },
      why: 'No deposits: 100,000 splits by repayments of 30,000 and 10,000.',
    },
    {
      in: { method: 'deposit', value: '500000', mortgage: '500000', selling: '0' },
      error: 'Nothing is left to share',
      why: 'The mortgage is as big as the value.',
    },
  ],
  'settlement-apportionment': [
    {
      in: { settle: '2026-12-01', rates: '3650', paid: '1825', other: '0', otherPaid: '0' },
      out: { Adjustment: '$295.00 from buyer to seller', 'Seller’s share': '$1,530.00 for 153 days', 'Buyer’s share': '$2,120.00 for 212 days', 'Cost per day': '$10.00', 'Rating year': '1 July 2026 to 30 June 2027' },
      why: '1 July to 1 December 2026 is 31 + 31 + 30 + 31 + 30 = 153 days. 3,650 / 365 = 10 a day, so the seller owes 1,530 and has paid 1,825: 295 back.',
    },
    {
      in: { settle: '2028-03-01', rates: '3000', paid: '1500', other: '660', otherPaid: '500' },
      out: { Adjustment: '$440.00 from seller to buyer', 'Seller’s share': '$2,440.00 for 244 days', 'Buyer’s share': '$1,220.00 for 122 days', 'Rating year': '1 July 2027 to 30 June 2028' },
      why: 'The 2027/28 year has 366 days. 1 July 2027 to 1 March 2028 is 184 + 31 + 29 = 244 days at (3,000 + 660) / 366 = 10. Seller owes 2,440 and paid 2,000.',
    },
  ],
  'bridging-finance': [
    {
      in: { owing: '300000', buying: '900000', cash: '200000', rate: '6', months: '4', sale: '800000', selling: '5', fees: '1000', capitalise: 'true' },
      out: { 'Interest while you own both': '$20,151', 'Peak debt': '$1,000,000', 'Mortgage after your old home sells': '$261,151', 'Interest if the sale takes 3 months longer': '$35,529', 'Peak debt compared with both homes': '58.8%' },
      why: 'Peak 300,000 + 900,000 - 200,000 = 1,000,000. Compounding 0.5% for 4 months adds 20,151, and for 7 months 35,529. Sale nets 800,000 x 0.95 = 760,000.',
    },
    {
      in: { owing: '300000', buying: '900000', cash: '200000', rate: '6', months: '4', sale: '1100000', selling: '0', fees: '0', capitalise: 'false' },
      out: { 'Interest while you own both': '$20,000', 'Cash left after your old home sells': '$100,000', 'Interest if the sale takes 3 months longer': '$35,000', 'Peak debt compared with both homes': '50%' },
      why: 'Paid monthly: 5,000 x 4 = 20,000 and 5,000 x 7 = 35,000. Sale of 1,100,000 clears the 1,000,000 and leaves 100,000.',
    },
    {
      in: { owing: '300000', buying: '900000', cash: '1200000', rate: '6', months: '4', sale: '800000', selling: '0' },
      error: 'do not need a bridging loan',
      why: 'Cash of 1,200,000 covers the old mortgage and the new home.',
    },
  ],
};
export default cases;
