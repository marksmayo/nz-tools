import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  "working-for-families": [
    {
      in: { income: "44900", children: "2", inWork: "true" },
      out: { "Weekly payment": "$423.44", "Yearly total": "$22,019", "Payments stop at family income of": "$124,969" },
      why: "7,921 + 6,454 + 147 x 52 (7,644) = 22,019, with no reduction at the threshold.",
    },
    {
      in: { income: "64900", children: "4", inWork: "false" },
      out: { "Yearly total": "$21,783" },
      why: "7,921 + 3 x 6,454 = 27,283, less 20,000 x 27.5% = 5,500.",
    },
    {
      in: { income: "300000", children: "4", inWork: "true" },
      out: { "Yearly total": "$0", "Payments stop at family income of": "$174,744" },
      why: "27,283 + 162 x 52 (8,424) = 35,707; / 0.275 = 129,844 over the threshold.",
    },
  ],
  "best-start": [
    {
      in: { birth: "2026-09-01", today: "2027-01-01", income: "89000", leaveWeeks: "0" },
      out: { "Weekly payment now": "$37.33", "Weekly payment from age one": "$37.33", "Estimated total still to come": "$5,194", "Last day of payments": "Friday, 31 August 2029" },
      why: "4,041 - 21% of 10,000 = 1,941 a year; 974 days / 7 x 37.33.",
    },
    {
      in: { birth: "2026-03-01", today: "2027-01-01", income: "150000", leaveWeeks: "0" },
      out: { "Weekly payment now": "$77.71", "Weekly payment from age one": "$0.00", "Estimated total still to come": "$655", "No income-tested payment above": "$98,243" },
      why: "Born before April 2026, so 59 days left of the untested first year at 77.71 a week; nothing after.",
    },
    {
      in: { birth: "2024-06-01", today: "2027-01-01", income: "50000", leaveWeeks: "0" },
      out: { "Weekly payment now": "$77.71", "Estimated total still to come": "$1,676" },
      why: "Aged two, full rate, 151 days to the third birthday.",
    },
    {
      in: { birth: "2027-02-01", today: "2027-01-01", income: "50000", leaveWeeks: "26" },
      out: { "Weekly payment now": "$77.71", "Estimated total still to come": "$10,147" },
      why: "1,096 days from birth to age three is 156.57 weeks, less 26 weeks of parental leave.",
    },
    {
      in: { birth: "2023-01-01", today: "2027-01-01" },
      error: "turns three",
      why: "The child is already four.",
    },
  ],
  "familyboost": [
    {
      in: { fees: "3000", income: "40000" },
      out: { "Refund for the quarter": "$850.00", "Before the income reduction": "$1,200.00", "Reduction for income": "$350.00", "Share of fees refunded": "28.3%" },
      why: "40% of 3,000 = 1,200 less 7% of 5,000 = 350.",
    },
    {
      in: { fees: "5000", income: "57287" },
      out: { "Refund for the quarter": "$0.00", "Before the income reduction": "$1,560.00" },
      why: "40% would be 2,000, held at 1,560, but income is over the 57,286 limit.",
    },
    {
      in: { fees: "0", income: "30000" },
      out: { "Refund for the quarter": "$0.00", "Share of fees refunded": "0%" },
      why: "No fees, no refund.",
    },
  ],
  "childcare-cost": [
    {
      in: { hours: "30", fee: "10", free: "20", extras: "15", subsidy: "0", income: "120000", weeks: "52" },
      out: { "Weekly cost after everything": "$75.00", "You pay the centre each week": "$115.00", "FamilyBoost back each week": "$40.00", "Cost a year": "$3,900", "Real cost per hour of care": "$2.50" },
      why: "10 paid hours = 100 a week; 1,300 a quarter x 40% = 520, or 40 a week. 100 + 15 - 40 = 75.",
    },
    {
      in: { hours: "10", fee: "10", free: "20", extras: "5", subsidy: "50", income: "120000", weeks: "50" },
      out: { "Weekly cost after everything": "$5.00", "FamilyBoost back each week": "$0.00" },
      why: "All 10 hours are free, so only the optional charge is left.",
    },
  ],
  "twenty-hours-ece": [
    {
      in: { mon: "8", tue: "8", wed: "8", thu: "8", fri: "0", fee: "10" },
      out: { "Free hours used": "20 of 20", "Hours you pay for": "12", "Weekly cost": "$120.00" },
      why: "6 + 6 + 6 + 2 = 20 free out of 32 hours.",
    },
    {
      in: { mon: "4", tue: "4", wed: "9", thu: "0", fri: "0", fee: "8" },
      out: { "Free hours used": "14 of 20", "Hours you pay for": "3", "Weekly cost": "$24.00", "Value of the free hours": "$112.00" },
      why: "4 + 4 + 6 = 14 free, 3 charged.",
    },
  ],
  "paid-parental-leave": [
    {
      in: { pay: "1300", work: "employee", weeks: "26", topUp: "0" },
      out: { "Weekly payment before tax": "$811.05", "Weekly money after tax": "$690.12", "Normal weekly pay after tax": "$1,036.86", "Weeks left for your partner": "0 weeks" },
      why: "Held at 811.05. 42,174.60 a year is taxed 1,638 + 17.5% of 26,574.60 = 6,288.56, or 120.93 a week.",
    },
    {
      in: { pay: "100", work: "self", weeks: "10", topUp: "0" },
      out: { "Weekly payment before tax": "$239.50", "Total after tax": "$2,144", "Weeks left for your partner": "16 weeks" },
      why: "The self-employed minimum of 239.50, taxed at 10.5%, for 10 weeks.",
    },
    {
      in: { pay: "200", work: "employee", weeks: "26", topUp: "50" },
      out: { "Weekly money after tax": "$222.88", "Change in weekly income": "$47.38" },
      why: "250 less 10.5% tax less ACC on the 50 top-up = 222.88. Normal pay after tax 175.50.",
    },
  ],
  "parental-leave-dates": [
    {
      in: { due: "2027-06-15", before: "2", paid: "26", total: "40" },
      out: { "Tell your employer in writing by": "Monday, 15 March 2027", "First day of leave": "Tuesday, 1 June 2027", "Last day of paid leave": "Monday, 29 November 2027", "First day back at work": "Tuesday, 7 March 2028", "If not returning, give notice by": "Monday, 14 February 2028", "Baby’s age when you go back": "About 38 weeks" },
      why: "1 June + 182 days of paid leave ends 29 November; + 280 days = 7 March 2028; last leave day 6 March less 21 = 14 February.",
    },
    {
      in: { due: "2027-06-15", before: "0", paid: "0", total: "10" },
      out: { "Last day of paid leave": "No paid leave", "First day back at work": "Tuesday, 24 August 2027" },
      why: "10 weeks from the due date is 24 August.",
    },
  ],
  "stay-home-or-work": [
    {
      in: { hourly: "30", hours: "20", kiwisaver: "0", loan: "false", childcare: "100", travel: "50", other: "10", wff: "true" },
      out: { "Weekly pay after deductions": "$505.50", "Working for Families lost": "$165.00", "Better off each week by": "$180.50" },
      why: "600 a week: tax on 31,200 is 1,638 + 2,730 = 4,368, ACC 546, net 505.50. Less 165 WFF and 160 costs = 180.50.",
    },
    {
      in: { hourly: "0", hours: "20", kiwisaver: "3", loan: "true", childcare: "100", travel: "0", other: "0", wff: "false" },
      out: { "Better off each week by": "-$100.00", "Share of pay you keep": "0%" },
      why: "No pay, but childcare still costs 100.",
    },
  ],
  "child-support-estimate": [
    {
      in: { allowance: "30000", expenditure: "10000", yours: "90000", theirs: "50000", care: "nights", nights: "110" },
      out: { "Estimated result": "You pay $5,100 a year", "Each month": "$425.00", "Your share of income": "75%", "Your care cost percentage": "24%" },
      why: "60,000 of 80,000 = 75%. 110 nights is 30%, a 24% care cost. 51% x 10,000.",
    },
    {
      in: { allowance: "30000", expenditure: "10000", yours: "40000", theirs: "70000", care: "nights", nights: "219" },
      out: { "Estimated result": "You receive $4,500 a year", "Your care cost percentage": "65%" },
      why: "Income share 10,000 of 50,000 = 20%. 219 nights is 60%, the other parent has 40% of nights: 25 + 2 x 5 = 35, so yours is 65%. 45% x 10,000.",
    },
    {
      in: { allowance: "30000", expenditure: "10000", yours: "31000", theirs: "129000", care: "nights", nights: "0" },
      out: { "Estimated result": "You pay $1,211 a year", "Formula result before the minimum": "$100" },
      why: "1% of 10,000 = 100, lifted to the 1,211 minimum with no care.",
    },
    {
      in: { allowance: "30000", expenditure: "10000", yours: "30000", theirs: "50000", care: "nights", nights: "20" },
      out: { "Estimated result": "You pay $1,211 a year", "Your share of income": "0%" },
      why: "No income over the allowance and no recognised care, so the minimum applies.",
    },
    {
      in: { allowance: "30000", expenditure: "10000", yours: "50000", theirs: "50000", care: "nights", nights: "182" },
      out: { "Estimated result": "Nobody pays", "Your care cost percentage": "50%" },
      why: "Half the income and 49% of nights, which counts as 50%.",
    },
    {
      in: { allowance: "30000", expenditure: "10000", yours: "50000", theirs: "50000", care: "percent", percent: "76" },
      out: { "Estimated result": "You receive $2,600 a year" },
      why: "50% - 76% = -26% of 10,000.",
    },
    {
      in: { allowance: "30000", expenditure: "10000", yours: "20000", theirs: "30000", care: "nights", nights: "20" },
      error: "within the living allowance",
      why: "Neither parent has income above the allowance.",
    },
  ],
  "cost-of-raising-child": [
    {
      in: { age: "0", everyday: "100", childcare: "200", school: "50", housing: "0", inflation: "0" },
      out: { "Total until 18": "$179,400", "Average a year": "$9,967", "Cost in the next year": "$15,600" },
      why: "100 x 52 x 18 = 93,600; 200 x 52 x 5 = 52,000; 50 x 52 x 13 = 33,800.",
    },
    {
      in: { age: "16", everyday: "100", childcare: "200", school: "0", housing: "0", inflation: "10" },
      out: { "Total until 18": "$10,920", "Cost in the next year": "$5,200" },
      why: "5,200 at 16 and 5,720 at 17.",
    },
  ],
  "nappy-cost": [
    {
      in: { perDay: "6", months: "24", price: "0.5", setup: "730", washes: "7", wash: "1", resale: "100" },
      out: { "Disposables in total": "$2,190", "Cloth in total": "$1,360", "Cloth saves": "$830", "Cloth pays for itself after": "12.0 months", "Disposables used": "4,380" },
      why: "730 days x $3 = 2,190. Cloth 730 + 730 washing - 100 = 1,360. Saves $2 a day, so 730 takes 365 days.",
    },
    {
      in: { perDay: "1", months: "12", price: "0.5", setup: "100", washes: "7", wash: "1", resale: "0" },
      out: { "Cloth saves": "-$283", "Cloth pays for itself after": "Not in this time" },
      why: "Washing at $1 a day costs more than 50 cents of disposables. 182.50 - 465 = -282.50.",
    },
    {
      in: { perDay: "6", months: "6", price: "0.5", setup: "730", washes: "7", wash: "1", resale: "0" },
      out: { "Cloth pays for itself after": "Not in this time" },
      why: "It needs 12 months but nappies are only used for 6.",
    },
  ],
  "baby-formula-cost": [
    {
      in: { bottles: "6", size: "150", scoop: "10", water: "50", tin: "900", price: "30" },
      out: { "Weekly cost": "$42.00", "One tin lasts": "5.0 days", "Tins a month": "6.1", "Cost of each bottle": "$1.00", "Powder used a day": "180 g" },
      why: "6 x 3 scoops x 10 g = 180 g a day, a fifth of a tin, $6 a day.",
    },
    {
      in: { bottles: "4", size: "200", scoop: "9", water: "60", tin: "1200", price: "40" },
      out: { "Weekly cost": "$28.00", "One tin lasts": "10.0 days", "Monthly cost": "$121.67" },
      why: "4 x 200 / 60 x 9 = 120 g a day, a tenth of a tin, $4 a day.",
    },
  ],
  "baby-age": [
    {
      in: { birth: "2026-09-01", due: "2026-09-29", on: "2026-12-28" },
      out: { "Age in weeks": "16 weeks and 6 days", "Age in months": "3 months and 27 days", "Age in days": "118 days", "Corrected age": "12 weeks and 6 days", "First birthday": "Wednesday, 1 September 2027" },
      why: "29 days of September after the 1st + 31 + 30 + 28 = 118. Four weeks early.",
    },
    {
      in: { birth: "2026-12-01", due: "2027-01-10", on: "2026-12-28" },
      out: { "Age in weeks": "3 weeks and 6 days", "Corrected age": "13 days until the due date" },
      why: "27 days old; 28 December to 10 January is 13 days.",
    },
    {
      in: { birth: "2026-12-01", due: "2026-11-28", on: "2026-12-08" },
      out: { "Age in weeks": "1 week and 0 days", "Corrected age": "Same as actual age, not born early" },
      why: "Born three days after the due date.",
    },
    {
      in: { birth: "2026-12-01", due: "2026-12-01", on: "2026-11-30" },
      error: "on or after the birth date",
      why: "The date is before the birth.",
    },
  ],
  "school-start-date": [
    {
      in: { birth: "2022-03-12", cohort: "false" },
      out: { "First day they can start": "Friday, 12 March 2027", "Must be enrolled by": "Sunday, 12 March 2028", "Age on the first day": "5 years, 0 months and 0 days" },
      why: "12 March 2027 is a Friday.",
    },
    {
      in: { birth: "2022-03-13", cohort: "false" },
      out: { "First day they can start": "Monday, 15 March 2027", "Age on the first day": "5 years, 0 months and 2 days" },
      why: "13 March 2027 is a Saturday, so Monday 15 March.",
    },
    {
      in: { birth: "2022-03-14", cohort: "false" },
      out: { "First day they can start": "Monday, 15 March 2027", "Fifth birthday": "Sunday, 14 March 2027" },
      why: "14 March 2027 is a Sunday.",
    },
    {
      in: { birth: "2022-03-12", cohort: "true", entry: "2027-05-03" },
      out: { "First day they can start": "Monday, 3 May 2027", "Age on the first day": "5 years, 1 month and 21 days" },
      why: "12 April is one month, then 21 days to 3 May.",
    },
    {
      in: { birth: "2022-06-12", cohort: "true", entry: "2027-05-03" },
      error: "before the fifth birthday",
      why: "The child is still four on 3 May 2027.",
    },
    { in: { birth: '2022-03-12', cohort: 'true', entry: '2029-05-07' }, error: 'after the sixth birthday', why: 'The child turns six on 12 March 2028.' },
  ],
  "school-year-level": [
    {
      in: { birth: "2018-08-20", target: "2027", cutoff: "03-31" },
      out: { "Year level in 2027": "Year 4", "School stage": "Primary", "Year 1 in": "2024", "Starts Year 9 in": "2032", "Year 13 in": "2036" },
      why: "Turns 5 in August 2023, Year 0 that year, Year 1 in 2024, so 2027 is Year 4.",
    },
    {
      in: { birth: "2022-02-10", target: "2033", cutoff: "03-31" },
      out: { "Year level in 2033": "Year 7", "School stage": "Intermediate or full primary", "Year 1 in": "2027" },
      why: "Turns 5 in February 2027, so Year 1 is 2027 and 2033 is Year 7.",
    },
    {
      in: { birth: "2022-05-10", target: "2027", cutoff: "03-31" },
      out: { "Year level in 2027": "Year 0 (new entrant)" },
      why: "Turns 5 on 10 May 2027, after the 31 March cut-off.",
    },
    {
      in: { birth: "2022-05-10", target: "2035", cutoff: "06-30" },
      out: { "Year level in 2035": "Year 9", "School stage": "Secondary" },
      why: "With a 30 June cut-off Year 1 is 2027, so 2035 is Year 9.",
    },
    {
      in: { birth: "2000-02-10", target: "2027", cutoff: "03-31" },
      out: { "Year level in 2027": "Finished Year 13", "School stage": "Left school" },
      why: "Year 1 in 2005, Year 13 in 2017.",
    },
    {
      in: { birth: "2025-02-10", target: "2027", cutoff: "03-31" },
      error: "turn five in 2030",
      why: "Only two years old in 2027.",
    },
  ],
  "back-to-school-cost": [
    {
      in: { children: "2", uniform: "200", shoes: "100", stationery: "50", device: "500", trips: "60", donation: "90", weeks: "10" },
      out: { "Total cost": "$2,000", "Cost per child": "$1,000", "Save each week": "$200.00", "Donation tax credit to claim": "$60.00" },
      why: "200 + 100 + 50 + 500 + 60 + 90 = 1,000 each. A third of 180 = 60.",
    },
    {
      in: { children: "1", uniform: "0", shoes: "80", stationery: "40", device: "0", trips: "0", donation: "0", weeks: "1" },
      out: { "Total cost": "$120", "Save each week": "$120.00", "Donation tax credit to claim": "$0.00" },
      why: "80 + 40 = 120 in one week.",
    },
  ],
  "pocket-money": [
    {
      in: { age: "10", perYear: "1", chores: "5", perChore: "2", save: "30", give: "10" },
      out: { "Pocket money a week": "$20.00", "To spend": "$12.00", "To save": "$6.00", "To give": "$2.00", "Cost to you a year": "$1,040.00", "They save in a year": "$312.00" },
      why: "10 + 5 x 2 = 20 a week; 60%, 30% and 10%.",
    },
    {
      in: { save: "70", give: "40" },
      error: "more than 100%",
      why: "70% + 40% = 110%.",
    },
  ],
  "family-savings-goal": [
    {
      in: { age: "8", start: "18", cost: "13000", inflation: "0", saved: "1000", rate: "0" },
      out: { "Save each month": "$100.00", "Goal when study starts": "$13,000", "Time to save": "10 years" },
      why: "12,000 to go over 120 months with no growth.",
    },
    {
      in: { age: "13", start: "18", cost: "20000", inflation: "3", saved: "1000", rate: "6" },
      out: { "Save each month": "$312.98", "Goal when study starts": "$23,185", "What you have now will grow to": "$1,349" },
      why: "Goal 20,000 x 1.03^5 = 23,185. 1,000 x 1.005^60 = 1,349. The 21,837 gap / 69.7700 = 312.98.",
    },
    {
      in: { age: "17", start: "18", cost: "1000", inflation: "0", saved: "5000", rate: "0" },
      out: { "Save each month": "$0.00", "Time to save": "1 year" },
      why: "Already saved more than the goal.",
    },
  ],
  "student-allowance-living-costs": [
    {
      in: { support: "300", job: "200", family: "0", rent: "250", food: "100", bills: "50", travel: "30", fun: "20", weeks: "40", borrowed: "true" },
      out: { "Left over each week": "$50.00", "Position after the study year": "$2,000", "Added to your student loan": "$12,000", "Rent as a share of money in": "50%" },
      why: "500 in, 450 out, x 40 weeks. 300 x 40 borrowed.",
    },
    {
      in: { support: "0", job: "0", family: "0", rent: "250", food: "100", bills: "50", travel: "30", fun: "20", weeks: "40", borrowed: "false" },
      out: { "Short each week": "$450.00", "Position after the study year": "-$18,000", "Added to your student loan": "$0", "Rent as a share of money in": "No money coming in" },
      why: "Nothing in and 450 out for 40 weeks.",
    },
  ],
  "tertiary-study-cost": [
    {
      in: { fees: "10000", years: "2", rise: "10", course: "1000", living: "300", weeks: "40", free: "true", salary: "74128" },
      out: { "Total to borrow": "$36,000", "Fees over the degree": "$21,000", "Fees Free takes off": "$11,000", "Repayments a year": "$6,000", "Years to repay": "6.0", "Fees as a share of the cost": "28%" },
      why: "10,000 + 11,000 fees, 2,000 course, 24,000 living = 47,000 less final-year 11,000. Repay 12% of 50,000.",
    },
    {
      in: { fees: "10000", years: "2", rise: "10", course: "1000", living: "300", weeks: "40", free: "false", salary: "20000" },
      out: { "Total to borrow": "$47,000", "Fees Free takes off": "$0", "Years to repay": "No repayments at this income" },
      why: "Same costs with no Fees Free; 20,000 is under the repayment threshold.",
    },
    {
      in: { fees: "0", years: "1", rise: "0", course: "0", living: "0", weeks: "0", free: "false", salary: "50000" },
      out: { "Total to borrow": "$0", "Fees as a share of the cost": "0%" },
      why: "A free course with nothing borrowed.",
    },
    {
      in: { fees: "20000", years: "1", rise: "0", course: "0", living: "0", weeks: "0", free: "true", salary: "50000" },
      out: { "Total to borrow": "$8,000", "Fees Free takes off": "$12,000" },
      why: "Fees Free is held at 12,000.",
    },
  ],
  "winter-energy-payment": [
    {
      in: { who: "single", start: "2027-05-01", power: "40.92" },
      out: { "Weekly payment": "$20.46", "Season total": "$450.12", "Days in the season for you": "154 days", "Share of extra winter costs covered": "50%" },
      why: "1 May to 1 October counting both days is 154 days = 22 weeks x 20.46.",
    },
    {
      in: { who: "family", start: "2027-01-10", power: "0" },
      out: { "Season total": "$700.04", "Paid from": "Saturday, 1 May 2027", "Share of extra winter costs covered": "No extra costs entered" },
      why: "Already on a benefit: 22 weeks x 31.82.",
    },
    {
      in: { who: "family", start: "2027-09-18", power: "50" },
      out: { "Season total": "$63.64", "Days in the season for you": "14 days" },
      why: "18 September to 1 October is 14 days, two weeks at 31.82.",
    },
    {
      in: { start: "2027-10-02" },
      error: "season has ended",
      why: "The season closes on 1 October.",
    },
  ],
  "benefit-abatement": [
    {
      in: { pay: "30", tax: "20", type: "jobseeker", benefit: "350", hours: "12" },
      out: { "Total income a week": "$498.00", "Benefit reduced by": "$140.00", "Better off from working by": "$148.00", "Benefit stops at earnings of": "$660 a week" },
      why: "360 earned, 200 over 160 x 70% = 140. 350 - 140 + 288 = 498. 160 + 350 / 0.7 = 660.",
    },
    {
      in: { pay: "30", tax: "20", type: "sole", benefit: "517", hours: "15" },
      out: { "Benefit reduced by": "$167.00", "Benefit you still get": "$350.00", "Share of wages you keep": "42.9%", "Benefit stops at earnings of": "$950 a week" },
      why: "450 earned: 90 x 30% = 27 plus 200 x 70% = 140. Stops at 250 + 490 / 0.7 = 950.",
    },
    {
      in: { pay: "30", tax: "20", type: "custom", benefit: "30", hours: "0", limit1: "100", rate1: "50", limit2: "200", rate2: "80" },
      out: { "Total income a week": "$30.00", "Share of wages you keep": "0%", "Benefit stops at earnings of": "$160 a week" },
      why: "100 + 30 / 0.5 = 160. No hours, so only the benefit.",
    },
    {
      in: { type: "custom", limit1: "300", limit2: "200" },
      error: "at or above the first",
      why: "The steps are out of order.",
    },
    {
      in: { pay: "30", tax: "20", type: "custom", benefit: "0", hours: "10", limit1: "100", rate1: "0", limit2: "200", rate2: "80" },
      out: { "Total income a week": "$240.00", "Benefit stops at earnings of": "$200 a week" },
      why: "No benefit and no first reduction: 300 less 20% tax.",
    },
  ],
  "wedding-budget": [
    {
      in: { food: "100", drinks: "40", hire: "10", venue: "5000", clothes: "5000", photos: "3000", other: "2000", months: "10", guests: "100", buffer: "10" },
      out: { "Total budget": "$33,000", "Total cost per guest": "$330", "Saved by inviting 10 fewer": "$1,650", "Allowance for surprises": "$3,000", "Save each month": "$3,300" },
      why: "150 x 100 + 15,000 = 30,000, plus 10%.",
    },
    {
      in: { food: "100", drinks: "40", hire: "10", venue: "5000", clothes: "5000", photos: "3000", other: "2000", months: "10", guests: "5", buffer: "0" },
      out: { "Total budget": "$15,750", "Saved by inviting 10 fewer": "$750" },
      why: "150 x 5 + 15,000. Only 5 guests can be cut.",
    },
  ],
  "funeral-cost": [
    {
      in: { director: "4000", casket: "2000", farewell: "1000", service: "500", food: "500", help: "wi", wi: "2697.43", funds: "1000" },
      out: { "Left for family to pay": "$4,303", "Total cost": "$8,000", "Grant counted": "$2,697.43" },
      why: "8,000 - 2,697.43 - 1,000 = 4,302.57.",
    },
    {
      in: { director: "4000", casket: "2000", farewell: "1000", service: "500", food: "500", help: "acc", acc: "9000", funds: "1500" },
      out: { "Left for family to pay": "$0", "Grant counted": "$8,000.00", "Money left over": "$1,500" },
      why: "The grant covers all 8,000 and is not counted past it.",
    },
    {
      in: { director: "4000", casket: "2000", farewell: "1000", service: "500", food: "500", help: "none", funds: "0" },
      out: { "Left for family to pay": "$8,000" },
      why: "No grant and no funds.",
    },
  ],
  "family-tree-relationship": [
    {
      in: { you: "2", them: "2", half: "false" },
      out: { "They are your": "First cousin", "You are their": "First cousin", "Average shared DNA": "12.5%" },
      why: "Shared grandparents: 2 x 0.5^4 = 12.5%.",
    },
    {
      in: { you: "2", them: "2", half: "true" },
      out: { "They are your": "First cousin", "You are their": "First cousin", "Average shared DNA": "6.25%" },
      why: "Half first cousins share half of 12.5%.",
    },
    {
      in: { you: "2", them: "4", half: "false" },
      out: { "They are your": "First cousin, twice removed", "You are their": "First cousin, twice removed", "Average shared DNA": "3.125%" },
      why: "Smaller number 2 is first cousins, two generations apart; 2 x 0.5^6.",
    },
    {
      in: { you: "3", them: "2", half: "false" },
      out: { "They are your": "First cousin, once removed", "You are their": "First cousin, once removed", "Average shared DNA": "6.25%" },
      why: "One generation apart; 2 x 0.5^5.",
    },
    {
      in: { you: "2", them: "5", half: "false" },
      out: { "They are your": "First cousin, 3 times removed", "You are their": "First cousin, 3 times removed", "Average shared DNA": "1.563%" },
      why: "Three generations apart; 2 x 0.5^7.",
    },
    {
      in: { you: "1", them: "1", half: "false" },
      out: { "They are your": "Brother or sister", "You are their": "Brother or sister", "Average shared DNA": "50%" },
      why: "Shared parents: 2 x 0.5^2.",
    },
    {
      in: { you: "0", them: "0", half: "false" },
      out: { "They are your": "Yourself", "You are their": "Yourself", "Average shared DNA": "100%" },
      why: "The same person.",
    },
    {
      in: { you: "0", them: "1", half: "true" },
      out: { "They are your": "Son or daughter", "You are their": "Parent", "Average shared DNA": "50%" },
      why: "You are the ancestor, one step up; direct lines are never half.",
    },
    {
      in: { you: "0", them: "2", half: "false" },
      out: { "They are your": "Grandchild", "You are their": "Grandparent", "Average shared DNA": "25%" },
      why: "Two steps in a direct line.",
    },
    {
      in: { you: "6", them: "0", half: "false" },
      out: { "They are your": "4 x great-grandparent", "You are their": "4 x great-grandchild", "Average shared DNA": "1.563%" },
      why: "Two steps is grandparent, four more greats; 0.5^6.",
    },
    {
      in: { you: "1", them: "3", half: "false" },
      out: { "They are your": "Great-niece or nephew", "You are their": "Great-aunt or uncle", "Average shared DNA": "12.5%" },
      why: "Two steps below a sibling; 2 x 0.5^4.",
    },
  ],
};
export default cases;
