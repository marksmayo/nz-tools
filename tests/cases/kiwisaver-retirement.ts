import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'kiwisaver-projection': [
    {
      in: { age: "63", balance: "10000", salary: "80000", own: "3.0", employer: "3", ret: "0", growth: "0", inflation: "0" },
      out: { "Balance at 65": "$18,681", "In today’s dollars": "$18,681", "You put in": "$4,800", "Employer puts in after tax": "$3,360", "Government puts in": "$521", "Investment returns": "$0" },
      why: "2 years with no returns: 2 x (2,400 own + 2,400 x 70% employer after ESCT + 260.72 government) + 10,000 = 18,681.44.",
    },
    {
      in: { age: "40", balance: "50000", salary: "70000", own: "4.0", employer: "3.5", ret: "4.5", growth: "3", inflation: "2" },
      out: { "Balance at 65": "$439,189", "In today’s dollars": "$267,699", "You put in": "$102,086", "Employer puts in after tax": "$60,595", "Government puts in": "$6,518" },
      why: "Separate month by month run in Python: 300 monthly steps at 1.045^(1/12), pay up 3% each year, ESCT band rechecked yearly, 260.72 added at each year end, then divided by 1.02^25.",
    },
    {
      in: { age: "64", balance: "0", salary: "200000", own: "3.0", employer: "0", ret: "0", growth: "0", inflation: "0" },
      out: { "Balance at 65": "$6,000", "Government puts in": "$0" },
      why: "3% of 200,000 = 6,000. Income is over 180,000, so no government contribution.",
    },
  ],
  'kiwisaver-contribution-rates': [
    {
      in: { age: "64", balance: "0", salary: "80000", from: "3.0", to: "6.0", ret: "0", growth: "0", inflation: "0" },
      out: { "Difference at 65": "$2,680", "Change in take-home pay a week": "-$46.15", "Balance at 65 on 3%": "$4,341", "Balance at 65 on 6%": "$7,021" },
      why: "One year. 3%: 2,400 + 2,400 x 70% + 260.72 = 4,340.72. 6%: 4,800 + 2,800 x 70% + 260.72 = 7,020.72. Difference 2,680. Extra 2,400 a year from pay is 46.15 a week.",
    },
    {
      in: { age: "35", balance: "20000", salary: "65000", from: "3.5", to: "8.0", ret: "4.5", growth: "3", inflation: "2" },
      out: { "Difference at 65": "$144,797", "Change in take-home pay a week": "-$56.25", "Balance at 65 on 3.5%": "$239,739" },
      why: "Separate month by month run in Python for 30 years at each rate, divided by 1.02^30. Pay drops by 4.5% of 65,000 / 52 = 56.25 a week.",
    },
    {
      in: { from: "4.0", to: "4.0" },
      error: "two different",
      why: "Same rate twice, so nothing to compare.",
    },
  ],
  'kiwisaver-government-contribution': [
    {
      in: { today: "2027-05-05", soFar: "600", weekly: "20", age: "30", income: "60000" },
      out: { "Top-up needed": "$282.86", "Pay it before": "30 June 2027", "Government adds without a top-up": "$190.00", "Extra from the government if you top up": "$70.72", "You will have put in by 30 June": "$760.00", "Full weeks left": "8" },
      why: "5 May to 30 June is 56 days, 8 weeks. 600 + 160 = 760, x 25% = 190. 1,042.86 - 760 = 282.86. 260.72 - 190 = 70.72.",
    },
    {
      in: { today: "2026-12-28", soFar: "1500", weekly: "0", age: "30", income: "60000" },
      out: { "Top-up needed": "$0.00", "Pay it before": "30 June 2027", "Government adds without a top-up": "$260.72", "Extra from the government if you top up": "$0.00" },
      why: "Already over 1,042.86, so the full 260.72 is due. After 30 June 2026, the year ends 30 June 2027.",
    },
    {
      in: { today: "2026-12-28", income: "180001" },
      error: "over $180,000",
      why: "Over the 180,000 income cap.",
    },
  ],
  'kiwisaver-fees': [
    {
      in: { balance: "100000", yearly: "0", years: "1", ret: "10", feeA: "1", feeB: "0", fixedA: "0", fixedB: "120" },
      out: { "Difference between the funds": "$975", "Fund A final balance": "$108,900", "Fund B final balance": "$109,875", "Lost to fees in fund A": "$1,100 (1%)" },
      why: "No fees: 110,000. A: 110,000 x 0.99 = 108,900. B: 110,000 less 12 payments of 10 grown monthly at 1.1^(1/12), about 125.",
    },
    {
      in: { balance: "20000", yearly: "5000", years: "20", ret: "6", feeA: "1.2", feeB: "0.4", fixedA: "0", fixedB: "0" },
      out: { "Difference between the funds": "$24,919", "Fund A final balance": "$214,492", "Fund B final balance": "$239,410", "Lost to fees in fund A": "$38,584 (15.2%)" },
      why: "Separate 240 month run in Python. Net yearly growth is 1.06 x 0.988 for A, 1.06 x 0.996 for B and 1.06 with no fees.",
    },
    {
      in: { balance: "0", yearly: "0", years: "5" },
      out: { "Difference between the funds": "$0", "Lost to fees in fund A": "$0 (0%)" },
      why: "Nothing invested, nothing lost.",
    },
  ],
  'kiwisaver-fund-type': [
    {
      in: { balance: "50000", weekly: "100", years: "10", conservative: "2.5", balanced: "3.5", growth: "4.5", aggressive: "5.5", inflation: "2" },
      out: { "Gap between highest and lowest": "$31,175", "Conservative fund": "$122,973", "Balanced fund": "$132,574", "Growth fund": "$142,947", "Aggressive fund": "$154,148" },
      why: "Separate 520 week run in Python at (1 + return)^(1/52) with 100 added each week.",
    },
    {
      in: { balance: "10000", weekly: "0", years: "1" },
      out: { "Gap between highest and lowest": "$300", "Conservative fund": "$10,250", "Balanced fund": "$10,350", "Growth fund": "$10,450", "Aggressive fund": "$10,550" },
      why: "One year with no contributions: 10,000 x 1.025, 1.035, 1.045 and 1.055.",
    },
  ],
  'kiwisaver-first-home-withdrawal': [
    {
      in: { balance: "50000", australian: "4000", joined: "2020-04-01", settle: "2027-02-01", live: "true", owned: "false", other: "25000", price: "700000" },
      out: { "You can withdraw": "$45,000.00", "Stays in KiwiSaver": "$5,000.00", "Three years is up on": "1 April 2023", "Total deposit": "$70,000.00", "Deposit as a share of the price": "10%", "Short of a 20% deposit by": "$70,000.00" },
      why: "50,000 - 4,000 Australian - 1,000 = 45,000. Plus 25,000 = 70,000, a tenth of 700,000.",
    },
    {
      in: { balance: "20000", australian: "0", joined: "2025-06-01", settle: "2027-02-01", live: "true", owned: "true", other: "30000", price: "100000" },
      out: { "You can withdraw": "$0.00", "Stays in KiwiSaver": "$20,000.00", "Three years is up on": "1 June 2028", "Total deposit": "$30,000.00", "Short of a 20% deposit by": "$0.00" },
      why: "Joined 1 June 2025, so three years is up on 1 June 2028, after the planned date. 30,000 of other savings is 30%.",
    },
    {
      in: { settle: "2027-02-01", live: "false" },
      error: "plan to live in",
      why: "Rentals and holiday homes do not qualify.",
    },
  ],
  'kiwisaver-esct': [
    {
      in: { salary: "80000", last: "80000", employer: "3.5" },
      out: { "Reaches your account a year": "$1,960.00", "ESCT rate": "30%", "Employer pays before tax": "$2,800.00", "ESCT taken": "$840.00", "Reaches your account a fortnight": "$75.38", "Real share of your salary": "2.45%" },
      why: "80,000 x 3.5% = 2,800. 82,800 is in the 30% ESCT band (64,201 to 93,720), so 840 comes off.",
    },
    {
      in: { salary: "100000", last: "60000", employer: "3" },
      out: { "Reaches your account a year": "$2,475.00", "ESCT rate": "17.5%" },
      why: "Last year’s 60,000 x 1.03 = 61,800 sets the 17.5% rate. 3,000 x 82.5% = 2,475.",
    },
  ],
  'kiwisaver-savings-suspension': [
    {
      in: { age: "64", salary: "80000", months: "12", own: "3.0", employer: "3", ret: "0", inflation: "0" },
      out: { "Less in KiwiSaver at 65, in today’s dollars": "$4,341", "Less in KiwiSaver at 65": "$4,341", "Extra in your pay while paused": "$2,400.00", "Extra in your pay each fortnight": "$92.31", "Employer money missed": "$1,680.00", "Government money missed": "$260.72" },
      why: "2,400 own + 1,680 employer after 30% ESCT + 260.72 government = 4,340.72.",
    },
    {
      in: { age: "30", salary: "60000", months: "6", own: "3.5", employer: "3.5", ret: "5", inflation: "2" },
      out: { "Less in KiwiSaver at 65": "$10,421", "Less in KiwiSaver at 65, in today’s dollars": "$5,211", "Extra in your pay while paused": "$1,050.00", "Employer money missed": "$866.25", "Government money missed": "$0.00" },
      why: "Own 2,100 a year, employer 2,100 x 82.5% = 1,732.50. Half a year of own money still earns 1,050 x 25% = 262.50, capped at 260.72, so no government money is missed. Six monthly amounts grown at 5% for the 414 months left, by a separate run in Python.",
    },
  ],
  'kiwisaver-late-start': [
    {
      in: { age: "25", salary: "60000", delay: "5", own: "3.5", employer: "3.5", ret: "4.5", growth: "3", inflation: "2" },
      out: { "Cost of waiting, in today’s dollars": "$48,972", "Cost of waiting at 65": "$108,133", "Balance at 65 if you start now": "$644,321", "Balance at 65 if you wait": "$536,189" },
      why: "Two separate month by month runs in Python: 40 years from 60,000, and 35 years from 60,000 x 1.03^5.",
    },
    {
      in: { age: "62", salary: "80000", delay: "1", own: "3.0", employer: "3", ret: "0", growth: "0", inflation: "0" },
      out: { "Cost of waiting at 65": "$4,341", "Balance at 65 if you start now": "$13,022", "Balance at 65 if you wait": "$8,681", "What you would keep in your pay by waiting": "$2,400" },
      why: "Each year is 2,400 + 1,680 + 260.72 = 4,340.72 with no returns: three years against two.",
    },
    {
      in: { age: "60", delay: "5" },
      error: "You turn 65 in 5 years",
      why: "Five years from 60 is already 65.",
    },
  ],
  'kiwisaver-self-employed': [
    {
      in: { age: "40", balance: "20000", income: "70000", weekly: "30", ret: "4.5", inflation: "2" },
      out: { "Government adds a year": "$260.72", "Weekly amount for the full contribution": "$20.06", "You put in a year": "$1,560.00", "Balance at 65": "$142,772", "In today’s dollars": "$87,024", "Share of income you save": "2.2%" },
      why: "30 x 52 = 1,560, over 1,042.86, so the full 260.72. 1,042.86 / 52 = 20.055. Balance from a separate week by week run in Python over 25 years.",
    },
    {
      in: { age: "60", balance: "1000", income: "200000", weekly: "10", ret: "0", inflation: "0" },
      out: { "Government adds a year": "$0.00", "Balance at 65": "$3,600" },
      why: "Income is over 180,000. 1,000 + 5 x 520 = 3,600.",
    },
    {
      in: { age: "60", balance: "0", income: "0", weekly: "10", ret: "0", inflation: "0" },
      out: { "Government adds a year": "$130.00", "Balance at 65": "$3,250", "Share of income you save": "No income entered" },
      why: "520 x 25% = 130. 5 x 650 = 3,250.",
    },
  ],
  'kiwisaver-market-drop': [
    {
      in: { before: "50000", fall: "20", monthly: "500", ret: "5" },
      out: { "Rise needed to recover": "25%", "Balance after the fall": "$40,000.00", "Lost on paper": "$10,000.00", "Time to recover with contributions": "1 year 3 months", "Time to recover without contributions": "4 years 7 months" },
      why: "50,000 / 40,000 = 1.25. Counting months one by one in Python at 1.05^(1/12) until the balance passes 50,000.",
    },
    {
      in: { before: "10000", fall: "50", monthly: "0", ret: "10" },
      out: { "Rise needed to recover": "100%", "Time to recover with contributions": "7 years 4 months" },
      why: "ln 2 / ln 1.1 = 7.27 years = 87.3 months, so 88.",
    },
  ],
  'kiwisaver-kids': [
    {
      in: { age: "0", balance: "0", weekly: "10", ret: "5.5", inflation: "2" },
      out: { "Balance at 18": "$16,007", "You put in by 18": "$9,360", "Government adds by 18": "$260.00", "At 65 with nothing more added": "$198,234", "At 65 in today’s dollars": "$54,723" },
      why: "520 a year for 18 years = 9,360. Government adds 25% of 520 = 130 at 16 and again at 17. Balance from a separate week by week run in Python, then x 1.055^47.",
    },
    {
      in: { age: "15", balance: "1000", weekly: "0", ret: "0", inflation: "0" },
      out: { "Balance at 18": "$1,000", "Government adds by 18": "$0.00", "At 65 with nothing more added": "$1,000" },
      why: "Nothing added and no returns, so 1,000 stays 1,000.",
    },
  ],
  'nz-super-amount': [
    {
      in: { living: "couple", code: "M" },
      out: { "Each person gets a fortnight": "$854.08", "Each person gets a week": "$427.04", "Each person gets a year": "$22,206.08", "Household total a fortnight": "$1,708.16", "Before tax a fortnight, each": "$984.28" },
      why: "Published couple rate 854.08 each: x 2 = 1,708.16, x 26 = 22,206.08.",
    },
    {
      in: { living: "alone", code: "S" },
      out: { "Each person gets a fortnight": "$1,068.16", "Household total a fortnight": "$1,068.16", "Before tax a fortnight, each": "$1,294.74" },
      why: "647.37 a week x 2 = 1,294.74 before tax, less 17.5% = 1,068.16.",
    },
  ],
  'nz-super-eligibility-date': [
    {
      in: { dob: "1970-06-15", today: "2026-12-28", since20: "30", since50: "2.5" },
      out: { "You turn 65 on": "15 June 2035", "Time to go": "8 years 5 months 18 days", "Years in New Zealand you need since 20": "16 years", "Years still needed": "2.5 more years", "Earliest date to apply": "23 March 2035" },
      why: "Born 1 July 1969 to 30 June 1971 needs 16 years. 28 Dec 2026 to 28 May 2035 is 8 years 5 months, then 18 days. Needs 5 years since 50, has 2.5. 84 days before 15 June is 23 March.",
    },
    {
      in: { dob: "1959-06-30", today: "2026-12-28", since20: "9", since50: "9" },
      out: { "You turn 65 on": "30 June 2024", "Time to go": "You are already 65 or older", "Years in New Zealand you need since 20": "10 years", "Years still needed": "1 more year" },
      why: "Born on the last day of the 10-year group. Has 9 years, so 1 to go.",
    },
    {
      in: { dob: "1977-07-01", today: "2042-06-20", since20: "20", since50: "10" },
      out: { "You turn 65 on": "1 July 2042", "Time to go": "11 days", "Years in New Zealand you need since 20": "20 years", "Years still needed": "None, you have enough" },
      why: "Born on or after 1 July 1977 needs 20 years. 20 June to 1 July is 11 days.",
    },
    {
      in: { dob: "1977-06-30", today: "2041-06-30", since20: "19", since50: "10" },
      out: { "Time to go": "1 year", "Years in New Zealand you need since 20": "19 years" },
      why: "Born 1 July 1975 to 30 June 1977 needs 19 years. Exactly one year out.",
    },
    {
      in: { dob: "2030-01-01", today: "2026-12-28" },
      error: "must be before today",
      why: "A birth date in the future.",
    },
    {
      in: { today: "2026-12-28", since20: "5", since50: "10" },
      error: "cannot be more than",
      why: "Years since 50 are part of the years since 20.",
    },
    {
      in: { dob: "1990-06-15", today: "2026-12-28" },
      error: "do not fit that date of birth",
      why: "Someone aged 36 cannot have lived here for 30 years since they turned 20.",
    },
    {
      in: { dob: "1990-06-15", today: "2026-12-28", since20: "16.5", since50: "0" },
      out: { "Years still needed": "5 more years" },
      why: "Born after 1 July 1977 needs 20 years, and 5 since age 50. 20 - 16.5 = 3.5, so the 5 is the longer wait.",
    },
  ],
  'nz-super-working': [
    {
      in: { living: "alone", wages: "20000", loan: "false" },
      out: { "Total in the hand a fortnight": "$1,730.53", "Wages you keep a year": "$16,129.60", "Share of wages you keep": "80.6%", "Total income before tax": "$53,663.24", "Tax code for wages": "SH", "Tax code for NZ Super": "M" },
      why: "NZ Super 647.37 x 52 = 33,663.24. Wages: 19,836.76 at 17.5% and 163.24 at 30% = 3,520.41 tax, plus ACC 350. Total 53,663.24 is just into the SH band.",
    },
    {
      in: { living: "couple", wages: "50000", loan: "true" },
      out: { "Total in the hand a fortnight": "$2,063.18", "Wages you keep a year": "$31,613.59", "Tax code for wages": "M SL", "Tax code for NZ Super": "SH SL" },
      why: "NZ Super 25,591.28 + 50,000 = 75,591.28, in the SH band, and wages are the bigger income. Tax on top: 27,908.72 x 17.5% + 22,091.28 x 30%. ACC 875. Loan 12% of 50,000, as NZ Super is already over the threshold. In the hand: 75,591.28 less tax 14,897.88, ACC 875 and a loan repayment on both incomes of 51,463.28 x 12% = 6,175.59, over 26.",
    },
  ],
  'retirement-savings-target': [
    {
      in: { living: "alone", spend: "655.15", other: "0", retire: "65", until: "90", toGo: "0", ret: "2", inflation: "2" },
      out: { "Savings needed at retirement": "$130,000", "In the dollars of that time": "$130,000", "Gap to cover each week": "$100.00", "NZ Super each week": "$555.15" },
      why: "1,110.30 / 2 = 555.15, leaving 100 a week. Returns only match inflation, so 100 x 52 x 25 = 130,000.",
    },
    {
      in: { living: "couple", spend: "1200", other: "100", retire: "70", until: "90", toGo: "10", ret: "4", inflation: "2" },
      out: { "Savings needed at retirement": "$211,773", "In the dollars of that time": "$258,150", "Gap to cover each week": "$245.92" },
      why: "1,200 - 100 - 854.08 = 245.92 a week. Sum of 240 monthly payments discounted at the real rate 1.04/1.02, added up one by one in Python.",
    },
  ],
  'retirement-drawdown': [
    {
      in: { savings: "260000", weekly: "250", age: "65", ret: "2", inflation: "2" },
      out: { "Savings last": "20 years", "Money runs out at age": "85", "Taken out in the first year": "$13,000.00", "Left after 10 years, in today’s dollars": "$130,000", "Left after 20 years, in today’s dollars": "$0", "Weekly amount that never runs down savings": "$0.00" },
      why: "Returns only match inflation: 260,000 / 13,000 = 20 years.",
    },
    {
      in: { savings: "300000", weekly: "400", age: "65", ret: "5", inflation: "2" },
      out: { "Savings last": "18 years 8 months", "Money runs out at age": "83", "Left after 10 years, in today’s dollars": "$159,886" },
      why: "Month by month run in Python: 1,733.33 out each month, growing at (1.05/1.02)^(1/12).",
    },
    {
      in: { savings: "1000000", weekly: "100", age: "65", ret: "5", inflation: "2" },
      out: { "Savings last": "Indefinitely", "Money runs out at age": "Never at this rate", "Weekly amount that never runs down savings": "$558.13" },
      why: "Real growth is about 29,000 a year against 5,200 taken out.",
    },
    {
      in: { savings: "100000", weekly: "200", age: "65", ret: "0", inflation: "3" },
      out: { "Savings last": "8 years 5 months", "Weekly amount that never runs down savings": "$0.00" },
      why: "Savings lose 2.9% of buying power a year. Month by month run in Python.",
    },
  ],
  'four-percent-rule': [
    {
      in: { savings: "500000", rate: "4", target: "600", ret: "3.5", inflation: "2" },
      out: { "Income a year": "$20,000.00", "Income a week": "$384.62", "Lasts about": "31 years 4 months", "Nest egg for the income you want": "$780,000" },
      why: "500,000 x 4% = 20,000. 600 x 52 / 4% = 780,000. Real growth 1.035/1.02 - 1 = 1.4706%: n = -ln(1 - 7,352.94 / 20,000) / ln(1.014706) = 31.4 years.",
    },
    {
      in: { savings: "400000", rate: "5", target: "500", ret: "2", inflation: "2" },
      out: { "Income a year": "$20,000.00", "Lasts about": "20 years", "Nest egg for the income you want": "$520,000" },
      why: "No real growth: 100% / 5% = 20 years. 26,000 / 5% = 520,000.",
    },
    {
      in: { savings: "100000", rate: "3", ret: "8", inflation: "2" },
      out: { "Lasts about": "Indefinitely" },
      why: "Real growth of 5.9% is more than the 3% taken out.",
    },
  ],
  'retirement-spending-gap': [
    {
      in: { living: "alone", home: "200", food: "150", power: "80", transport: "80", health: "50", fun: "140", extra: "0" },
      out: { "Each week you are": "$144.85 short", "Each year you are": "$7,532.20 short", "Weekly spending": "$700.00", "NZ Super each week": "$555.15", "Share of spending NZ Super covers": "79.3%" },
      why: "Spending 700 less 555.15 = 144.85.",
    },
    {
      in: { living: "couple", home: "200", food: "150", power: "80", transport: "80", health: "50", fun: "140", extra: "50" },
      out: { "Each week you are": "$204.08 to spare", "NZ Super each week": "$854.08" },
      why: "854.08 + 50 - 700 = 204.08.",
    },
    {
      in: { home: "0", food: "0", power: "0", transport: "0", health: "0", fun: "0" },
      error: "at least one weekly cost",
      why: "No spending entered.",
    },
  ],
  'retire-early-calculator': [
    {
      in: { age: "35", invested: "100000", income: "70000", spending: "40000", ret: "5", withdrawal: "4" },
      out: { "Age you could stop work": "52", "Time to go": "17 years", "Amount you need": "$1,000,000", "Invested each year": "$30,000", "Savings rate": "42.9%", "Progress so far": "10%" },
      why: "40,000 / 4% = 1,000,000. n = ln((50,000 + 30,000) / (5,000 + 30,000)) / ln 1.05 = 16.94 years.",
    },
    {
      in: { age: "50", invested: "2000000", income: "50000", spending: "40000", ret: "5", withdrawal: "4" },
      out: { "Age you could stop work": "50", "Time to go": "You are there now", "Progress so far": "100%" },
      why: "2,000,000 is already past the 1,000,000 target.",
    },
    {
      in: { income: "50000", spending: "60000" },
      error: "nothing left to invest",
      why: "Spending is more than pay.",
    },
    {
      in: { invested: "0", income: "50000", spending: "50000" },
      error: "more than 60 years",
      why: "Nothing saved and nothing invested never reaches the target.",
    },
  ],
  'bridge-to-65': [
    {
      in: { age: "50", stop: "60", spend: "1000", income: "200", saved: "88000", ret: "2", inflation: "2" },
      out: { "Needed when you stop work": "$208,000", "Your savings by then": "$88,000", "Still to save": "$120,000", "Save each month until then": "$1,000.00", "Gap to cover": "5 years" },
      why: "800 x 52 x 5 = 208,000 with no real growth. 208,000 - 88,000 = 120,000 over 120 months.",
    },
    {
      in: { age: "50", stop: "62", spend: "700", income: "0", saved: "50000", ret: "5", inflation: "2" },
      out: { "Needed when you stop work": "$104,460", "Your savings by then": "$70,801", "Still to save": "$33,659", "Save each month until then": "$195.68" },
      why: "36 monthly payments of 3,033.33 discounted at 1.05/1.02, added one by one in Python. 50,000 x (1.05/1.02)^12, then the shortfall split over 144 growing deposits.",
    },
    {
      in: { age: "60", stop: "64", spend: "500", income: "0", saved: "500000", ret: "2", inflation: "2" },
      out: { "Still to save": "$0", "Save each month until then": "$0.00", "Gap to cover": "1 year" },
      why: "26,000 needed and 500,000 saved.",
    },
    {
      in: { age: "60", stop: "60" },
      error: "higher than your age",
      why: "No time left to save.",
    },
  ],
  'retirement-inflation': [
    {
      in: { weekly: "1000", age: "45", retire: "65", until: "90", inflation: "2.5" },
      out: { "Weekly budget when you retire": "$1,638.62", "Yearly budget when you retire": "$85,208", "Weekly budget at the end of your plan": "$3,037.90", "What $1,000 today will buy when you retire": "$610.27" },
      why: "1.025^20 = 1.638616 and 1.025^45 = 3.037903.",
    },
    {
      in: { weekly: "500", age: "20", retire: "21", until: "100", inflation: "10" },
      out: { "Weekly budget when you retire": "$550.00", "Yearly budget when you retire": "$28,600" },
      why: "500 x 1.1 = 550, x 52 = 28,600.",
    },
    {
      in: { age: "64", retire: "60" },
      error: "higher than your age",
      why: "Retirement age is in the past.",
    },
  ],
  'downsizing-calculator': [
    {
      in: { sell: "1000000", mortgage: "50000", commission: "3", buy: "700000", costs: "12000", saving: "30", years: "20", ret: "2", inflation: "2" },
      out: { "Cash freed up": "$208,000", "Weekly income from the cash": "$200.00", "Better off each week in total": "$230.00", "Cost of making the move": "$42,000" },
      why: "1,000,000 - 50,000 - 30,000 - 12,000 - 700,000 = 208,000. No real growth, so / (20 x 52) = 200 a week.",
    },
    {
      in: { sell: "900000", mortgage: "0", commission: "3.5", buy: "500000", costs: "20000", saving: "0", years: "25", ret: "4.5", inflation: "2" },
      out: { "Cash freed up": "$348,500", "Weekly income from the cash": "$357.72" },
      why: "900,000 - 31,500 - 20,000 - 500,000 = 348,500, divided by the sum of 300 monthly discount factors at 1.045/1.02, added in Python.",
    },
    {
      in: { sell: "600000", buy: "600000" },
      error: "does not free up any cash",
      why: "Same price plus costs frees nothing.",
    },
  ],
  'retirement-village-dmf': [
    {
      in: { price: "600000", fee: "30", build: "5", stay: "8", weekly: "150", rise: "0", other: "5000", growth: "3" },
      out: { "Payout when you leave": "$415,000", "Deferred management fee": "$180,000", "Weekly fees over your stay": "$62,400", "Total cost of living there": "$247,400", "Total cost per week": "$594.71", "What the same money in a house could be worth": "$760,062" },
      why: "30% of 600,000 = 180,000, plus 5,000. 150 x 52 x 8 = 62,400. Total 247,400 over 416 weeks. 600,000 x 1.03^8.",
    },
    {
      in: { price: "500000", fee: "25", build: "5", stay: "2", weekly: "100", rise: "10", other: "0", growth: "0" },
      out: { "Payout when you leave": "$450,000", "Deferred management fee": "$50,000", "Weekly fees over your stay": "$10,920" },
      why: "Two of five years: 125,000 x 2/5 = 50,000. 5,200 + 5,720 = 10,920.",
    },
  ],
  'reverse-mortgage-calculator': [
    {
      in: { home: "800000", loan: "100000", monthly: "0", rate: "8", growth: "2", years: "15" },
      out: { "Debt at the end": "$330,692", "Home value at the end": "$1,076,695", "Equity left": "$746,003", "Share of the home you still own": "69.3%", "Interest added": "$230,692", "Total you receive": "$100,000" },
      why: "100,000 x (1 + 0.08/12)^180 = 330,692. 800,000 x 1.02^15 = 1,076,695.",
    },
    {
      in: { home: "500000", loan: "200000", monthly: "1000", rate: "10", growth: "0", years: "20" },
      out: { "Debt at the end": "$2,224,984", "Equity left": "$0", "Share of the home you still own": "0%", "Total you receive": "$440,000" },
      why: "Separate 240 month run in Python. The debt passes the 500,000 home, so no equity is left. 200,000 + 240 x 1,000 = 440,000.",
    },
  ],
};
export default cases;
