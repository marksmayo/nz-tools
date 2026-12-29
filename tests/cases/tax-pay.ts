import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  'paye-calculator': [
    {
      in: { pay: '70000', period: 'annual', kiwisaver: '3.5', loan: 'true' },
      out: { 'Take-home pay each year': '$47,599.86', 'Take-home pay each week': '$915.38' },
      why: 'Tax 1,638 + 6,632.50 + 4,950 = 13,220.50; ACC 1,225; KiwiSaver 2,450; loan (70,000 - 24,128) x 12% = 5,504.64. 13,220.50 + 1,225 + 2,450 + 5,504.64 = 22,400.14, leaving 47,599.86.',
    },
    {
      in: { pay: '0', kiwisaver: '0.0' },
      out: { 'Take-home pay each year': '$0.00', 'Share of pay kept': '0%' },
      why: 'No pay, no deductions.',
    },
  ],
  'secondary-tax-calculator': [
    {
      in: { main: "50000", second: "300", period: "weekly", kiwisaver: "0.0", loan: "true" },
      out: { "Secondary tax code": "SH SL", "Take-home per week": "$168.75", "Take-home a year": "$8,775.00", "Income tax overpaid in the year": "$437.50" },
      why: "Total 50,000 + 15,600 = 65,600 is in the 30% bracket, so SH SL. 300 less 30%, 1.75% and 12% = 168.75. Real tax is 3,500 x 17.5% + 12,100 x 30% = 4,242.50 against 4,680 taken, so 437.50 over.",
    },
    {
      in: { main: "150000", second: "60000", period: "annual", kiwisaver: "3.0", loan: "false" },
      out: { "Secondary tax code": "SA", "Take-home a year": "$33,750.00", "Flat tax rate before ACC": "39%", "Income tax overpaid in the year": "$1,800.00" },
      why: "Total 210,000 is over 180,000, so SA at 39% = 23,400. The levy cap does not apply to secondary income, so ACC is 60,000 x 1.75% = 1,050. KiwiSaver 1,800. Real tax 9,900 + 11,700 = 21,600, so 1,800 over.",
    },
  ],
  'hourly-to-salary': [
    {
      in: { rate: "30", hours: "40", weeks: "52", kiwisaver: "3.5", loan: "false" },
      out: { "Annual pay before tax": "$62,400.00", "Take-home a year": "$48,183.50", "Take-home a week": "$926.61", "Take-home per paid hour": "$23.17" },
      why: "30 x 40 x 52 = 62,400. Tax 8,270.50 + 8,900 x 30% = 10,940.50; ACC 1,092; KiwiSaver 2,184. Leaves 48,183.50, over 2,080 hours = 23.17.",
    },
    {
      in: { rate: "20", hours: "20", weeks: "50", kiwisaver: "0.0", loan: "true" },
      out: { "Annual pay before tax": "$20,000.00", "Take-home a year": "$17,242.00" },
      why: "20 x 20 x 50 = 20,000, under the loan threshold. Tax 1,638 + 4,400 x 17.5% = 2,408; ACC 350. Leaves 17,242. The rate is below the minimum wage, so a warning shows.",
    },
  ],
  'salary-to-hourly': [
    {
      in: { salary: "83200", hours: "40", extra: "10", weeks: "40" },
      out: { "Real hourly rate": "$33.55", "Contract hourly rate": "$40.00", "Take-home per hour worked": "$25.97", "Unpaid hours a year": "400", "Unpaid hours at your contract rate": "$16,000.00" },
      why: "83,200 / 2,080 = 40.00. With 400 unpaid hours: 83,200 / 2,480 = 33.55. Net is 83,200 - 17,333.50 - 1,456 = 64,410.50, or 25.97 an hour.",
    },
    {
      in: { salary: "52000", hours: "40", extra: "10", weeks: "52" },
      out: { "Real hourly rate": "$20.00", "Contract hourly rate": "$25.00" },
      why: "52,000 / 2,080 = 25; 52,000 / 2,600 = 20, under the minimum wage of 23.95.",
    },
  ],
  'gross-from-net-pay': [
    {
      in: { net: "47599.86", period: "annual", kiwisaver: "3.5", loan: "true" },
      out: { "Salary needed before tax": "$70,000.00", "Share taken in deductions": "32%" },
      why: "Reverse of a 70,000 salary: tax 13,220.50, ACC 1,225, KiwiSaver 2,450 and loan 5,504.64 total 22,400.14 (32.0%), leaving 47,599.86.",
    },
    {
      in: { net: "801.60", period: "weekly", kiwisaver: "0.0", loan: "false" },
      out: { "Salary needed before tax": "$50,267.74" },
      why: "Net 41,683.20 a year sits in the 17.5% bracket: gross = (41,683.20 + 1,638 - 15,600 x 17.5%) / (1 - 0.1925) = 50,267.74.",
    },
  ],
  'pay-rise-calculator': [
    {
      in: { salary: "80000", type: "percent", percent: "5", inflation: "3", kiwisaver: "0.0", loan: "false" },
      out: { "Extra take-home a week": "$50.19", "Extra take-home a year": "$2,610.00", "Rise before tax": "$4,000.00 (5%)", "Share of the rise you keep": "65.3%", "Real change after inflation, a year": "$718.76", "Rise needed to match inflation": "$2,400.00" },
      why: "The 4,000 rise is all taxed at 33% + 1.75%, so 65.25% is kept: 2,610. Net goes from 62,322.50 to 64,932.50; 64,932.50 / 1.03 = 63,041.26, up 718.76.",
    },
    {
      in: { salary: "60000", type: "salary", newSalary: "66000", inflation: "0", kiwisaver: "3.0", loan: "true" },
      out: { "Extra take-home a year": "$3,195.00", "Rise before tax": "$6,000.00 (10%)", "Share of the rise you keep": "53.3%" },
      why: "6,000 taxed at 30%, ACC 1.75%, loan 12%, KiwiSaver 3%: 53.25% kept = 3,195.",
    },
    {
      in: { salary: "60000", type: "salary", newSalary: "60000" },
      error: "higher than your current",
      why: "The new salary is not higher, so there is no rise.",
    },
  ],
  'bonus-tax-calculator': [
    {
      in: { kind: "bonus", amount: "5000", pay: "1450", period: "weekly", kiwisaver: "3.0", loan: "true" },
      out: { "Lump sum in the hand": "$2,512.50", "PAYE on the lump sum": "$1,737.50", "Rate including ACC": "34.75%", "KiwiSaver from the lump sum": "$150.00", "Student loan from the lump sum": "$600.00", "Yearly income used to set the rate": "$80,400.00", "Income tax you may get back": "$81.00" },
      why: "1,450 x 52 = 75,400, plus 5,000 = 80,400, in the 33% bracket. 33% + 1.75% = 34.75%. Real tax is 2,700 x 30% + 2,300 x 33% = 1,569 against 1,650, so 81 comes back.",
    },
    {
      in: { kind: "redundancy", amount: "40000", pay: "5000", period: "monthly", loan: "false" },
      out: { "Lump sum in the hand": "$26,800.00", "Rate including ACC": "33%", "KiwiSaver from the lump sum": "$0.00", "Student loan from the lump sum": "$0.00", "Yearly income used to set the rate": "$100,000.00" },
      why: "5,000 x 12 + 40,000 = 100,000, taxed at a flat 33% with no ACC or KiwiSaver: 40,000 - 13,200.",
    },
    {
      in: { kind: "bonus", amount: "20000", pay: "5600", period: "fortnightly", kiwisaver: "0.0", loan: "false" },
      out: { "Rate including ACC": "33%", "Lump sum in the hand": "$13,400.00" },
      why: "5,600 x 26 + 20,000 = 165,600, over the 156,641 levy cap, so 33% with no ACC.",
    },
    {
      in: { kind: "retirement", amount: "40000", pay: "1500", period: "weekly", kiwisaver: "3.5", loan: "false" },
      out: { "Lump sum in the hand": "$25,400.00", "Rate including ACC": "33%", "KiwiSaver from the lump sum": "$1,400.00" },
      why: "78,000 + 40,000 = 118,000, taxed at 33%. A retirement payment has no ACC levy but does have KiwiSaver: 40,000 - 13,200 - 1,400.",
    },
    {
      in: { kind: "bonus", amount: "500", pay: "300", period: "weekly", kiwisaver: "0.0", loan: "true" },
      out: { "Student loan from the lump sum": "$40.32" },
      why: "The weekly threshold is 464, so (300 + 500 - 464) x 12% = 40.32.",
    },
  ],
  'marginal-tax-rate': [
    {
      in: { income: "100000", loan: "true" },
      out: { "Marginal income tax rate": "33%", "Average income tax rate": "22.88%", "Income tax for the year": "$22,877.50", "Next-dollar rate with levies and loan": "46.75%", "Kept from the next $100": "$53.25", "Average rate including ACC": "24.63%" },
      why: "Tax 15,650.50 + 21,900 x 33% = 22,877.50, or 22.88%. Next dollar 33% + 1.75% + 12% = 46.75%. ACC 1,750 brings the average to 24.63%.",
    },
    {
      in: { income: "200000", loan: "false" },
      out: { "Marginal income tax rate": "39%", "Income tax for the year": "$57,077.50", "Next-dollar rate with levies and loan": "39%", "Kept from the next $100": "$61.00" },
      why: "49,277.50 + 20,000 x 39% = 57,077.50. Over the ACC cap, so no levy on the next dollar.",
    },
    {
      in: { income: "20000", loan: "true" },
      out: { "Next-dollar rate with levies and loan": "19.25%" },
      why: "17.5% + 1.75%. Income is under the 24,128 loan threshold, so no 12%.",
    },
  ],
  'tax-code-finder': [
    {
      in: { kind: "main", income: "60000", support: "none", resident: "true", loan: "false" },
      out: { "Your tax code": "ME" },
      why: "Income is between 24,000 and 70,000, a tax resident and no family or benefit support, so the independent earner credit applies: ME.",
    },
    {
      in: { kind: "main", income: "60000", support: "wff", resident: "true", loan: "true" },
      out: { "Your tax code": "M SL", "How this pay is taxed": "Through the tax brackets" },
      why: "Working for Families rules out ME, so M, with SL for the loan.",
    },
    {
      in: { kind: "main", income: "60000", support: "none", resident: "false", loan: "false" },
      out: { "Your tax code": "M" },
      why: "Not a tax resident, so no independent earner credit: M.",
    },
    {
      in: { kind: "second", income: "78100", loan: "true" },
      out: { "Your tax code": "SH SL", "How this pay is taxed": "30% of every dollar, plus the ACC levy" },
      why: "78,100 is the top of the SH band (53,501 to 78,100).",
    },
    {
      in: { kind: "contract", income: "90000" },
      out: { "Your tax code": "WT" },
      why: "Schedular (contract) payments use WT.",
    },
    {
      in: { kind: "main", income: "35000", support: "benefit", loan: "false" },
      out: { "Your tax code": "S", "How this pay is taxed": "17.5% of every dollar, plus the ACC levy" },
      why: "The benefit is always taxed on M, so the job needs the secondary code for 15,601 to 53,500: S.",
    },
    {
      in: { kind: "main", income: "53663", support: "superMore", loan: "false" },
      out: { "Your tax code": "SH" },
      why: "NZ Super of 33,663 is bigger than wages of 20,000, so it takes M and the wages are SH (53,501 to 78,100). Same answer as the working while on NZ Super tool.",
    },
    {
      in: { kind: "main", income: "60000", support: "superLess", loan: "false" },
      out: { "Your tax code": "M" },
      why: "The job is the bigger income, so it takes M. NZ Super rules out ME.",
    },
  ],
  'tax-refund-estimator': [
    {
      in: { wages: "60000", paye: "11500", other: "1000", otherTax: "175", credit: "true" },
      out: { "Estimated result": "$624.50 refund", "Total income": "$61,000.00", "Income tax due": "$10,000.50", "ACC levy due": "$1,050.00", "Tax and levy already paid": "$11,675.00" },
      why: "Tax on 61,000 is 8,270.50 + 2,250 = 10,520.50, less 520 credit = 10,000.50. ACC 1,050. Paid 11,675 - 11,050.50 = 624.50 back.",
    },
    {
      in: { wages: "60000", paye: "11270.5", other: "10000", otherTax: "1750", credit: "false" },
      out: { "Estimated result": "$1,250.00 to pay", "Income tax due": "$13,220.50" },
      why: "PAYE on 60,000 was right (10,220.50 + 1,050). The other 10,000 owes 30% = 3,000 but only 1,750 was taken.",
    },
    {
      in: { wages: "60000", paye: "11270.5", other: "0", otherTax: "0", credit: "false" },
      out: { "Estimated result": "Nothing to pay or refund" },
      why: "PAYE of 10,220.50 tax + 1,050 ACC is exactly right.",
    },
  ],
  'independent-earner-credit': [
    {
      in: { income: "60000", months: "12", support: "none" },
      out: { "Credit for the year": "$520.00", "Status": "Full rate", "Worth per week over the year": "$10.00" },
      why: "60,000 is between 24,000 and 66,000: the full 520, or 10.00 a week.",
    },
    {
      in: { income: "68000", months: "6", support: "none" },
      out: { "Credit for the year": "$130.00", "Status": "Partly reduced by income", "Worth per week over the year": "$2.50" },
      why: "520 - 2,000 x 13c = 260, for 6 of 12 months = 130.",
    },
    {
      in: { income: "20000", months: "12", support: "none" },
      out: { "Credit for the year": "$0.00", "Status": "Income is under $24,000", "Worth per week over the year": "$0.00" },
      why: "Below the 24,000 floor.",
    },
    {
      in: { income: "70000", months: "12", support: "none" },
      out: { "Credit for the year": "$0.00", "Status": "Income is $70,000 or more", "Worth per week over the year": "$0.00" },
      why: "520 - 4,000 x 13c = 0.",
    },
    {
      in: { income: "60000", months: "12", support: "wff" },
      out: { "Credit for the year": "$0.00", "Status": "Not available with that income or status", "Worth per week over the year": "$0.00" },
      why: "Working for Families rules the credit out.",
    },
  ],
  'donation-tax-credit': [
    {
      in: { donated: "900", income: "50000", partner: "0" },
      out: { "Total you can claim back": "$300.00", "What the giving really costs": "$600.00", "Donations that earn no credit": "$0.00" },
      why: "One third of 900 = 300.",
    },
    {
      in: { donated: "15000", income: "9000", partner: "3000" },
      out: { "Total you can claim back": "$4,000.00", "Your claim": "$3,000.00", "Partner’s claim": "$1,000.00", "What the giving really costs": "$11,000.00", "Donations that earn no credit": "$3,000.00" },
      why: "You claim on 9,000 (3,000 back), partner on 3,000 (1,000 back), and 3,000 is above both incomes.",
    },
  ],
  'acc-earners-levy': [
    {
      in: { income: "80000" },
      out: { "Levy for 2026/27": "$1,400.00", "Levy per week": "$26.92", "Levy for 2027/28 on the same pay": "$1,464.00", "Increase next year": "$64.00", "Earnings above the 2026/27 cap": "$0.00", "Levy as a share of pay": "1.75%" },
      why: "80,000 x 1.75% = 1,400; x 1.83% = 1,464.",
    },
    {
      in: { income: "200000" },
      out: { "Levy for 2026/27": "$2,741.22", "Levy for 2027/28 on the same pay": "$2,932.47", "Increase next year": "$191.25", "Earnings above the 2026/27 cap": "$43,359.00" },
      why: "Published maximums: 156,641 x 1.75% = 2,741.22 and 160,244 x 1.83% = 2,932.47.",
    },
  ],
  'student-loan-repayment': [
    {
      in: { pay: "1300", period: "weekly", job: "main" },
      out: { "Student loan deduction each pay": "$100.32", "Repaid over a full year": "$5,216.64", "Pay you can earn before repaying": "$464.00", "Share of this pay": "7.72%" },
      why: "24,128 / 52 = 464. (1,300 - 464) x 12% = 100.32, x 52 = 5,216.64.",
    },
    {
      in: { pay: "500", period: "fortnightly", job: "second" },
      out: { "Student loan deduction each pay": "$60.00", "Pay you can earn before repaying": "$0.00", "Share of this pay": "12%" },
      why: "No threshold on a second job: 500 x 12% = 60.",
    },
    {
      in: { pay: "0", period: "weekly", job: "main" },
      out: { "Student loan deduction each pay": "$0.00", "Share of this pay": "0%" },
      why: "No pay, no deduction.",
    },
  ],
  'student-loan-payoff': [
    {
      in: { balance: "20000", salary: "74128", growth: "0", extra: "0" },
      out: { "Time to clear the loan": "3 years 4 months", "Time without extra payments": "3 years 4 months", "Repaid from pay in the first year": "$6,000.00" },
      why: "(74,128 - 24,128) x 12% = 6,000 a year. 20,000 / 6,000 = 3.33 years = 40 months.",
    },
    {
      in: { balance: "5200", salary: "20000", growth: "0", extra: "100" },
      out: { "Time to clear the loan": "1 year", "Time without extra payments": "More than 50 years", "Extra payments in the first year": "$5,200.00" },
      why: "Pay is under the threshold so nothing is deducted. 100 x 52 = 5,200 clears it in exactly a year.",
    },
    {
      in: { balance: "1500", salary: "49128", growth: "0", extra: "0" },
      out: { "Time to clear the loan": "6 months" },
      why: "25,000 x 12% = 3,000 a year, so 1,500 takes half a year.",
    },
    {
      in: { balance: "30000", salary: "20000", growth: "0", extra: "0" },
      error: "not clear after 50 years",
      why: "No repayments ever start on 20,000.",
    },
  ],
  'overseas-student-loan': [
    {
      in: { balance: "40000", rate: "5.6", years: "5" },
      out: { "Interest in a year if you pay nothing": "$2,240.00", "Minimum repayment a year": "$3,000.00", "Monthly payment to clear it in time": "$765.89", "Total interest on that plan": "$5,953.65", "Balance if you only pay the minimum": "$35,750" },
      why: "40,000 x 5.6% = 2,240. Balance over 30,000 so the minimum is 3,000. Table loan over 60 months = 765.89. Five rounds of x 1.056 - 3,000 leave 35,750.",
    },
    {
      in: { balance: "100000", rate: "5.6", years: "2" },
      out: { "Minimum repayment a year": "$5,000.00", "Balance if you only pay the minimum": "$101,234" },
      why: "Interest of 5,600 beats the 5,000 minimum, so the loan grows: 100,600, then 101,233.60.",
    },
    {
      in: { balance: "800", rate: "0", years: "1" },
      out: { "Minimum repayment a year": "$800.00", "Monthly payment to clear it in time": "$66.67", "Balance if you only pay the minimum": "$0" },
      why: "A balance under 1,000 is due in full. 800 / 12 = 66.67.",
    },
  ],
  'two-income-household-pay': [
    {
      in: { a: "80000", loanA: "false", b: "50000", loanB: "true", kiwisaver: "3.0" },
      out: { "Household take-home a year": "$96,784.86", "Household take-home a fortnight": "$3,722.49", "First person a fortnight": "$2,304.71", "Second person a fortnight": "$1,417.78", "Extra tax if one person earned it all": "$8,842.00" },
      why: "First: 80,000 - 16,277.50 - 1,400 - 2,400 = 59,922.50. Second: 50,000 - 7,658 - 875 - 1,500 - 3,104.64 = 36,862.36. Tax on 130,000 is 32,777.50, which is 8,842 more than 23,935.50. ACC is the same.",
    },
    {
      in: { a: "60000", loanA: "false", b: "0", loanB: "false", kiwisaver: "0.0" },
      out: { "Household take-home a year": "$48,729.50", "Second person a fortnight": "$0.00", "Extra tax if one person earned it all": "$0.00" },
      why: "One earner already: 60,000 - 10,220.50 - 1,050 = 48,729.50.",
    },
  ],
  'tax-band-history': [
    {
      in: { income: "60000" },
      out: { "Tax saved a year": "$799.50", "Tax saved a week": "$15.38", "Tax under the old brackets": "$11,020.00", "Tax under the current brackets": "$10,220.50", "Average rate, old and current": "18.37% and 17.03%" },
      why: "Old: 1,470 + 5,950 + 12,000 x 30% = 11,020. Current: 8,270.50 + 6,500 x 30% = 10,220.50. Saving 799.50.",
    },
    {
      in: { income: "100000" },
      out: { "Tax saved a year": "$1,042.50", "Tax under the old brackets": "$23,920.00" },
      why: "Old: 1,470 + 5,950 + 6,600 + 30,000 x 33% = 23,920. Current 22,877.50. Saving 1,042.50.",
    },
  ],
  'job-offer-comparison': [
    {
      in: { salaryA: "80000", employerA: "3", leaveA: "4", hoursA: "40", commuteA: "0", salaryB: "85000", employerB: "0", leaveB: "4", hoursB: "40", commuteB: "50", kiwisaver: "3.0", loan: "false" },
      out: { "Better on yearly value": "Job A, by $817.50", "Better per hour worked": "Job A, by $0.43", "Job A yearly value": "$64,002.50", "Job B yearly value": "$63,185.00" },
      why: "A: 80,000 - 16,277.50 tax - 1,400 ACC + 2,400 x 70% employer = 64,002.50. B: 85,000 - 17,927.50 - 1,487.50 - 50 x 48 commuting = 63,185. Your own KiwiSaver counts as yours.",
    },
    {
      in: { salaryA: "70000", employerA: "3", leaveA: "4", hoursA: "40", commuteA: "0", salaryB: "70000", employerB: "3", leaveB: "6", hoursB: "40", commuteB: "0", kiwisaver: "0.0", loan: "false" },
      out: { "Better on yearly value": "About the same", "Better per hour worked": "Job B, by $1.29" },
      why: "Same pay, but B spreads 57,024.50 over 46 weeks (1,840 hours) instead of 48 (1,920 hours).",
    },
  ],
  'part-time-hours-pay': [
    {
      in: { salary: "80000", full: "40", part: "32", saved: "0", kiwisaver: "0.0", loan: "false" },
      out: { "New take-home a week": "$989.61", "Take-home a week now": "$1,198.51", "Drop in take-home a week": "$208.90", "Better or worse off after costs saved": "$208.90 worse off a week", "New salary before tax": "$64,000.00", "Cut in hours": "20%", "Cut in take-home pay": "17.4%" },
      why: "Net on 80,000 is 62,322.50; on 64,000 it is 64,000 - 11,420.50 - 1,120 = 51,459.50. The drop is 10,863 a year, 208.90 a week.",
    },
    {
      in: { salary: "80000", full: "40", part: "32", saved: "300", kiwisaver: "0.0", loan: "false" },
      out: { "Better or worse off after costs saved": "$91.10 better off a week" },
      why: "300 saved less the 208.90 drop leaves 91.10 a week.",
    },
    {
      in: { salary: "80000", full: "30", part: "30" },
      error: "fewer than the hours",
      why: "The hours are not lower.",
    },
  ],
  'withholding-tax-schedular': [
    {
      in: { income: "80000", rate: "20", expenses: "10000", other: "0", loan: "true" },
      out: { "End of year result": "$2,725.14 to pay", "Tax withheld in the year": "$16,000.00", "Income tax due on contract income": "$13,220.50", "Student loan due on contract income": "$5,504.64", "Withholding rate that would match": "23.4%", "Paid to you after withholding": "$64,000.00" },
      why: "Tax on 70,000 is 13,220.50 and the loan is 45,872 x 12% = 5,504.64. Together 18,725.14, less 16,000 withheld.",
    },
    {
      in: { income: "10000", rate: "33", expenses: "0", other: "60000", loan: "false" },
      out: { "End of year result": "$300.00 refund", "Income tax due on contract income": "$3,000.00", "Student loan due on contract income": "$0.00", "Withholding rate that would match": "30%" },
      why: "10,000 on top of 60,000 is all taxed at 30% = 3,000, against 3,300 withheld.",
    },
    {
      in: { income: "1000", expenses: "2000" },
      error: "Expenses are higher",
      why: "A loss has no tax to compare.",
    },
  ],
  'overtime-pay-after-tax': [
    {
      in: { rate: "40", hours: "40", overtime: "5", multiple: "1.5", kiwisaver: "0.0", loan: "false" },
      out: { "Overtime in the hand": "$195.75", "Overtime before tax": "$300.00", "In the hand per overtime hour": "$39.15", "Share lost to deductions": "34.8%", "Take-home for the week": "$1,434.41" },
      why: "5 x 40 x 1.5 = 300. The normal week is already 83,200 a year, in the 33% bracket, so 34.75% comes off: 195.75.",
    },
    {
      in: { rate: "30", hours: "40", overtime: "4", multiple: "2.0", kiwisaver: "3.0", loan: "true" },
      out: { "Overtime in the hand": "$127.80", "Overtime before tax": "$240.00" },
      why: "62,400 a year plus 12,480 stays in the 30% bracket. 30% + 1.75% + 3% + 12% = 46.75% off 240 leaves 127.80.",
    },
  ],
  'payslip-checker': [
    {
      in: { gross: "1500", period: "weekly", code: "M", paye: "326.64", kiwisaver: "3.5", ks: "52.50", loan: "false" },
      out: { "Check result": "Looks right", "Expected PAYE": "$326.64", "Expected KiwiSaver": "$52.50", "Expected take-home pay": "$1,120.86" },
      why: "78,000 a year: tax 8,270.50 + 24,500 x 30% = 15,620.50, plus ACC 1,365, is 16,985.50, or 326.64 a week.",
    },
    {
      in: { gross: "2000", period: "fortnightly", code: "SH", paye: "450", kiwisaver: "3.0", ks: "30", loan: "true", sl: "240" },
      out: { "Check result": "2 lines to query", "Expected PAYE": "$635.00", "Expected KiwiSaver": "$60.00", "Expected student loan": "$240.00", "Expected take-home pay": "$1,065.00" },
      why: "SH is 30% + 1.75% of 2,000 = 635. KiwiSaver 60. Loan 12% of every dollar = 240. PAYE and KiwiSaver are both out.",
    },
    {
      in: { gross: "5000", period: "monthly", code: "ME", paye: "895.88", kiwisaver: "0.0", ks: "0", loan: "true", sl: "100" },
      out: { "Check result": "1 line to query", "Expected PAYE": "$895.88", "Expected student loan": "$358.72" },
      why: "60,000 a year: 10,220.50 + 1,050 - 520 credit = 10,750.50, or 895.88 a month. Loan 35,872 x 12% / 12 = 358.72, not 100.",
    },
    {
      in: { gross: "20000", period: "monthly", code: "SA", paye: "8150", kiwisaver: "0.0", ks: "0", loan: "false" },
      out: { "Check result": "Looks right", "Expected PAYE": "$8,150.00" },
      why: "39% + 1.75% of 20,000. The levy cap does not apply to secondary income.",
    },
  ],
  'total-remuneration': [
    {
      in: { total: "82400", employer: "3", kiwisaver: "0.0" },
      out: { "Base salary": "$80,000.00", "Employer contribution before tax": "$2,400.00", "Employer contribution after tax": "$1,680.00", "Take-home a fortnight": "$2,397.02", "Less take-home than a salary of the same size": "$60.23 a fortnight", "Total to ask for to keep this as your base": "$84,872.00" },
      why: "82,400 / 1.03 = 80,000. ESCT on 82,400 is 30%, leaving 1,680. The 2,400 difference would have been taxed at 34.75%.",
    },
    {
      in: { total: "100000", employer: "0", kiwisaver: "3.5" },
      out: { "Base salary": "$100,000.00", "Employer contribution after tax": "$0.00", "Take-home a fortnight": "$2,764.33" },
      why: "Nothing for KiwiSaver, so the base is the whole package. Net 100,000 - 22,877.50 - 1,750 - 3,500 = 71,872.50.",
    },
  ],
  'tax-on-interest-dividends': [
    {
      in: { other: "90000", interest: "1000", rwt: "17.5", dividend: "720", imputation: "280" },
      out: { "End of year result": "$155.00 to pay", "Tax due on this income": "$660.00", "RWT on interest": "$175.00", "RWT on dividends": "$50.00", "Imputation credits used": "$280.00", "Imputation credits carried forward": "$0.00", "Kept after all tax": "$1,340.00" },
      why: "2,000 of extra income at 33% = 660. Already covered: 175 + 50 RWT + 280 credits = 505. Short by 155.",
    },
    {
      in: { other: "0", interest: "0", rwt: "10.5", dividend: "7200", imputation: "2800" },
      out: { "End of year result": "$500.00 refund", "Tax due on this income": "$1,050.00", "RWT on dividends": "$500.00", "Imputation credits used": "$1,050.00", "Imputation credits carried forward": "$1,750.00" },
      why: "Tax on 10,000 at 10.5% = 1,050, all covered by credits. The 500 RWT comes back and 1,750 of credits carry forward.",
    },
    {
      in: { dividend: "100", imputation: "50" },
      error: "too high",
      why: "The most a 100 dividend can carry is 38.89.",
    },
  ],
};
export default cases;
