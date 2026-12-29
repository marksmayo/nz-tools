import type { Cases } from '../../src/lib/types';

const cases: Cases = {
  "rent-affordability": [
    {
      in: { income: "70000", partner: "0", kiwisaver: "3.5", loan: "false", costs: "450" },
      out: { "Weekly rent at 30%": "$306", "Household take-home a week": "$1,021.24" },
      why: "Tax on 70,000: 1,638 + 6,632.50 + 4,950 = 13,220.50; ACC 1,225; KiwiSaver 2,450. Net 53,104.50 / 52 = 1,021.24; 30% = 306.",
    },
    {
      in: { income: "15600", partner: "15600", kiwisaver: "0", loan: "true", costs: "600" },
      out: { "Weekly rent at 40%": "$211", "Most you could pay after other costs": "$0" },
      why: "Each keeps 15,600 x (1 - 0.105 - 0.0175) = 13,689; together 526.50 a week, 40% = 210.60. Under the student loan threshold. Costs exceed income.",
    },
  ],
  "flat-rent-split": [
    {
      in: { rent: "900", shared: "50", rooms: "Front, 20, 2\nBack, 10, 1\nStudio, 10, 1" },
      out: { "Front pays": "$450.00", "Back pays": "$225.00", "Shared space cost per person": "$125.00" },
      why: "90 m² at $10 each. Shared space 500 / 4 people = 125 each. Front 20 x 10 + 2 x 125 = 450; Back 100 + 125 = 225; all rooms add to 900.",
    },
    {
      in: { rooms: "Front, big, 2" },
      error: "Write each line like",
      why: "A size that is not a number is refused.",
    },
    {
      in: { rooms: "Front, , 2" },
      error: "Write each line like",
      why: "A missing size is refused.",
    },
    {
      in: { rooms: "A, 10, 1\nA, 12, 1" },
      error: "different name",
      why: "Two rooms with the same name cannot be told apart.",
    },
    {
      in: { rooms: "Front, 12, 0" },
      error: "someone living in it",
      why: "Shared space cannot be split between no people.",
    },
    {
      in: { shared: "0", rooms: "Front, 0, 1" },
      error: "at least one bedroom",
      why: "No floor area at all, so rent per square metre has no answer.",
    },
    {
      in: { rent: '600', shared: '20', rooms: 'Front, 20, 2\nSpare, 10, 0' },
      out: { 'Front pays': '$480.00', 'Spare pays': '$120.00' },
      note: 'A room with nobody in it',
      why: '50 m² at $12 each. Front 20 x 12 + all 240 of the shared space = 480. The empty room is still 10 x 12 = 120.',
    },
  ],
  "flat-bill-split": [
    {
      in: { bill: "240", fixed: "60", days: "30", flatmates: "Aroha, 0\nBen, 15\nMei, 0" },
      out: { "Aroha pays": "$92.00", "Ben pays": "$56.00", "Usage cost per person per day": "$2.40" },
      why: "Usage 180 over 75 person-days = 2.40. Fixed 20 each. Aroha 20 + 72 = 92, Ben 20 + 36 = 56; 92 + 56 + 92 = 240.",
    },
    {
      in: { bill: "50", fixed: "60" },
      error: "cannot be more than the whole bill",
      why: "Fixed charges of 60 do not fit in a bill of 50.",
    },
    {
      in: { days: "7", flatmates: "Ben, 8" },
      error: "more days than the bill covers",
      why: "Away 8 days of a 7 day bill is impossible.",
    },
    {
      in: { days: "7", flatmates: "Ben, 7" },
      error: "home for a day",
      why: "Nobody was home, so usage has nobody to go to.",
    },
  ],
  "couple-rent-split": [
    {
      in: { rent: "900", bills: "100", singles: "2", bedroom: "50" },
      out: { "Couple pays together": "$425.00", "Each single flatmate": "$287.50", "Single flatmate saves vs rent per room": "$37.50" },
      why: "Bedrooms 450 / 3 = 150. Shared (450 + 100) / 4 = 137.50. Single 287.50, couple 150 + 275 = 425. Per room a single pays 300 + 25 = 325, so saves 37.50.",
    },
    {
      in: { rent: "600", bills: "0", singles: "1", bedroom: "0" },
      out: { "Couple pays together": "$400.00", "Each person in the couple": "$200.00" },
      why: "With no bedroom share it is per head: 600 / 3 = 200 each.",
    },
  ],
  "rent-conversion": [
    {
      in: { amount: "700", period: "week", basis: "days" },
      out: { "Monthly rent": "$3,041.67", "Yearly rent": "$36,500.00", "Daily rent": "$100.00" },
      why: "$100 a day x 365 = 36,500; / 12 = 3,041.67.",
    },
    {
      in: { amount: "2600", period: "month", basis: "weeks" },
      out: { "Weekly rent": "$600.00", "Fortnightly rent": "$1,200.00", "Short each month if you pay four weeks": "$200.00" },
      why: "2,600 x 12 / 52 = 600 a week. Four weeks is 2,400, 200 short.",
    },
  ],
  "bond-calculator": [
    {
      in: { rent: "600", bondWeeks: "4", advance: "2", petWeeks: "2", other: "300", refund: "2000" },
      out: { "Needed to move in": "$5,100.00", Bond: "$2,400.00", "Cost once your old bond is back": "$3,100.00" },
      why: "2,400 bond + 1,200 pet + 1,200 advance + 300 = 5,100; less 2,000 back = 3,100.",
    },
    {
      in: { rent: "500", bondWeeks: "3", advance: "1", petWeeks: "0", other: "0", refund: "0" },
      out: { "Needed to move in": "$2,000.00", "Most a landlord can ask for upfront": "$3,000.00" },
      why: "1,500 + 500 = 2,000. The most is 4 weeks bond + 2 weeks advance = 6 x 500.",
    },
    {
      in: { bondWeeks: "5" },
      error: "Must be 4 or less",
      why: "Bond over four weeks of rent is not legal.",
    },
  ],
  "pet-bond": [
    {
      in: { rent: "550", pet: "new", asked: "1500", bond: "2200", newRent: "600" },
      out: { "Most the pet bond can be": "$1,100.00", "Asked for above the limit": "$400.00", "Total bond held": "$3,300.00", "Pet bond top-up allowed after the increase": "$100.00" },
      why: "2 x 550 = 1,100, so 400 too much. 2,200 + 1,100 = 3,300. New limit 1,200, top-up 100.",
    },
    {
      in: { rent: "550", pet: "old", asked: "500", bond: "2200", newRent: "600" },
      out: { "Most the pet bond can be": "$0.00", "Asked for above the limit": "$500.00", "Total bond held": "$2,200.00" },
      why: "Pets allowed before 1 December 2025 cannot be charged a pet bond.",
    },
  ],
  "notice-period-tenant": [
    {
      in: { mode: "given", date: "2027-03-01", delivery: "0", rent: "700" },
      out: { "Earliest last day of the tenancy": "Monday, 22 March 2027", "Rent until the last day": "$2,100.00" },
      why: "1 March + 21 days = 22 March 2027. Three weeks at 700.",
    },
    {
      in: { mode: "leaving", date: "2027-03-31", delivery: "4", rent: "700" },
      out: { "Give notice no later than": "Saturday, 6 March 2027", "Notice counted from": "Wednesday, 10 March 2027", "Days from giving notice": "25 days" },
      why: "31 March - 25 days = 6 March; received four days later on 10 March, 21 days before.",
    },
  ],
  "notice-period-landlord": [
    {
      in: { reason: "none", date: "2027-01-01", delivery: "0" },
      out: { "Earliest end of the tenancy": "Thursday, 1 April 2027", "Notice needed": "90 days" },
      why: "1 January is day 1 of the year, + 90 = day 91 = 1 April 2027 in a common year.",
    },
    {
      in: { reason: "family", date: "2027-01-01", delivery: "3" },
      out: { "Earliest end of the tenancy": "Monday, 15 February 2027", "Earliest the tenant could choose to leave": "Monday, 25 January 2027", "Family must move in by": "Sunday, 16 May 2027" },
      why: "Received 4 January; + 42 = 15 February; tenant + 21 = 25 January; + 90 more = 16 May.",
    },
  ],
  "rent-increase-date": [
    {
      in: { last: "2026-03-01", notice: "2026-12-01" },
      out: { "Earliest the new rent can start": "Monday, 1 March 2027", "What sets the date": "12 months since the last change", "Notice needed by for the 12 month date": "Thursday, 31 December 2026" },
      why: "Notice ends 30 January 2027, before the 12 months is up on 1 March 2027.",
    },
    {
      in: { last: "2024-05-01", notice: "2027-01-01" },
      out: { "Earliest the new rent can start": "Tuesday, 2 March 2027", "What sets the date": "60 days’ notice" },
      why: "12 months passed long ago; 1 January + 60 days = 2 March 2027.",
    },
  ],
  "rent-increase-impact": [
    {
      in: { before: "500", after: "550", inflation: "4", income: "2000" },
      out: { "Extra cost a year": "$2,600", "Rent change": "10%", "Rent if it had matched inflation": "$520.00", "New rent compared with inflation": "$30.00 a week above", "Share of take-home pay after": "27.5%" },
      why: "50 x 52 = 2,600; 50/500 = 10%; 500 x 1.04 = 520; 550/2,000 = 27.5%.",
    },
    {
      in: { before: "500", after: "510", inflation: "4", income: "2000" },
      out: { "New rent compared with inflation": "$10.00 a week at or below", "Rent change": "2%" },
      why: "510 is 10 under the inflation-matched 520.",
    },
  ],
  "rent-arrears": [
    {
      in: { rent: "700", paidTo: "2027-02-01", today: "2027-02-11", extra: "100" },
      out: { "Rent owing": "$1,000.00", "Days behind": "10 days", "21 day threshold": "11 days away", "21 days behind on": "Monday, 22 February 2027", "Time to catch up": "10 weeks" },
      why: "2 to 11 February is 10 days at 100 a day. 1 February + 21 = 22 February.",
    },
    {
      in: { rent: "700", paidTo: "2027-02-01", today: "2027-02-22", extra: "100" },
      out: { "Rent owing": "$2,100.00", "21 day threshold": "Reached" },
      why: "Exactly 21 days unpaid at 100 a day.",
    },
    {
      in: { rent: "700", paidTo: "2027-02-10", today: "2027-02-01", extra: "100" },
      out: { "Rent owing": "$0.00", "Time to catch up": "0 weeks" },
      why: "Paid ahead, so nothing is owed.",
    },
  ],
  "rent-paid-to-date": [
    {
      in: { start: "2027-01-01", rent: "700", paid: "2150", today: "2027-01-10" },
      out: { "Rent is paid up to and including": "Thursday, 21 January 2027", "Days covered": "21 days", "Left over as credit": "$50.00", "Position on the comparison date": "Up to date, 11 days ahead" },
      why: "2,150 / 100 a day = 21 days and 50 over. 1 to 21 January.",
    },
    {
      in: { start: "2027-01-01", rent: "700", paid: "700", today: "2027-01-10" },
      out: { "Rent is paid up to and including": "Thursday, 7 January 2027", "Position on the comparison date": "3 days behind", "Next payment due": "Friday, 8 January 2027" },
      why: "One week covers 1 to 7 January; 8, 9 and 10 January are unpaid.",
    },
  ],
  "fixed-term-ending": [
    {
      in: { end: "2027-03-31", today: "2026-12-28" },
      out: { "Give notice no later than": "Wednesday, 10 March 2027", "Notice window opens": "Thursday, 31 December 2026", "Status on the day you chose": "Too early to give notice" },
      why: "31 March - 21 days = 10 March, - 90 days = 31 December. 28 December is before the window.",
    },
    {
      in: { end: "2027-03-31", today: "2027-02-01" },
      out: { "Give notice no later than": "Wednesday, 10 March 2027", "Notice window opens": "Thursday, 31 December 2026", "Status on the day you chose": "Window is open now" },
      why: "31 March - 21 days = 10 March, - 90 days = 31 December. 1 February is inside the window.",
    },
    {
      in: { end: "2027-03-31", today: "2027-03-11" },
      out: { "Give notice no later than": "Wednesday, 10 March 2027", "Notice window opens": "Thursday, 31 December 2026", "Status on the day you chose": "Window closed, both sides must agree" },
      why: "31 March - 21 days = 10 March, - 90 days = 31 December. 11 March is 20 days before the end.",
    },
    {
      in: { end: '2026-12-01', today: '2026-12-29' },
      out: { 'Status on the day you chose': 'Term has ended: now periodic unless notice was given', 'Becomes periodic from, if nobody acts': 'Wednesday, 2 December 2026' },
      why: 'The day checked is four weeks after the term ended.',
    },
  ],
  "healthy-homes-heating": [
    {
      in: { length: "5", width: "5", height: "2.4", insulation: "poor", outside: "-2", heater: "2" },
      out: { "Estimated heater size": "3.0 kW", "Room volume": "60 m³", "Your fixed heating": "About 1.0 kW short" },
      why: "60 m³ x 2.5 W x 20 degrees = 3,000 W.",
    },
    {
      in: { length: "5", width: "5", height: "2.4", insulation: "good", outside: "8", heater: "2" },
      out: { "Estimated heater size": "1.5 kW", "Your fixed heating": "Looks big enough" },
      why: "60 x 1.2 x 10 = 720 W, lifted to the smallest heater the standard counts.",
    },
    {
      in: { outside: "18" },
      error: "below 18°C",
      why: "No heating is needed when it is already 18°C.",
    },
    {
      in: { length: '4', width: '4', height: '2.4', insulation: 'good', outside: '2', heater: '1' },
      out: { 'Estimated heater size': '1.5 kW', 'Your fixed heating': 'About 0.5 kW short' },
      why: '38.4 m³ x 1.2 x 16 = 0.74 kW, but the standard does not count a heater under 1.5 kW.',
    },
  ],
  "healthy-homes-ventilation": [
    {
      in: { floor: "20", openable: "1", kitchenMm: "150", kitchenFlow: "0", bathMm: "100", bathFlow: "25" },
      out: { "Opening window area needed": "1.00 m²", Windows: "Meets the 5% rule", "Kitchen fan": "Meets the size rule", "Bathroom fan": "Meets the size rule" },
      why: "5% of 20 = 1. Kitchen passes on 150 mm, bathroom on 25 L/s.",
    },
    {
      in: { floor: "20", openable: "0.6", kitchenMm: "125", kitchenFlow: "40", bathMm: "100", bathFlow: "0" },
      out: { Windows: "Short by 0.40 m²", "Kitchen fan": "Too small: needs 150 mm or 50 L/s", "Bathroom fan": "Too small: needs 120 mm or 25 L/s" },
      why: "1.0 - 0.6 = 0.4 short, and neither fan reaches either size.",
    },
  ],
  "income-related-rent": [
    {
      in: { income: "700", threshold: "500", market: "600", rate: "25" },
      out: { "Estimated weekly rent": "$225.00", "Share of income": "32.1%", "Weekly change at the 30% rate": "$25.00" },
      why: "500 x 25% + 200 x 50% = 225. At 30% it is 250.",
    },
    {
      in: { income: "2000", threshold: "500", market: "600", rate: "30" },
      out: { "Estimated weekly rent": "$600.00", "Below market rent by": "$0.00" },
      why: "150 + 750 = 900 is over market rent, so 600 applies.",
    },
  ],
  "accommodation-supplement": [
    {
      in: { type: "rent", cost: "293", entry: "93", max: "165", benefit: "true" },
      out: { "Estimated weekly payment": "$140.00", "Housing cost left to pay": "$153.00", "Held at the maximum": "No" },
      why: "(293 - 93) x 70% = 140.",
    },
    {
      in: { type: "board", cost: "500", counted: "62", entry: "10", max: "165", benefit: "false", income: "900", limit: "800" },
      out: { "Estimated weekly payment": "$140.00", "Housing cost that counts": "$310.00", "Taken off for income": "$25.00", "Held at the maximum": "Yes" },
      why: "310 - 10 = 300 x 70% = 210, held at 165; less 25% of 100 = 25 gives 140.",
    },
  ],
  'boarder-income-tax': [
    {
      in: { boarders: '1', board: '400', weeks: '52', people: '3', home: 'own', price: '480000', supplement: '0', transport: '0', cost: '245', rate: '30.0' },
      out: { 'Do you pay tax?': 'Yes, on part of it', 'Board received': '$20,800', 'Standard costs in total': '$19,140', 'Taxable income': '$1,660', 'Estimated tax': '$498.00', 'Weekly board with no tax': '$368 for 1 boarder' },
      why: 'The IR1255 owner example: 4% of 480,000 = 19,200, a third is 6,400. Plus 245 x 52 = 12,740 is 19,140. 20,800 - 19,140 = 1,660 x 30%.',
    },
    {
      in: { boarders: '1', board: '300', weeks: '48', people: '2', home: 'rent', rent: '350', supplement: '0', transport: '0', cost: '245', rate: '30.0' },
      out: { 'Do you pay tax?': 'No tax to pay', 'Standard costs in total': '$20,160', 'Taxable income': '$0', 'Estimated tax': '$0.00' },
      why: 'The IR1255 renter example: rent of 18,200 x 1/2 x 48/52 = 8,400 (they round 48/52 to 0.92 and get 8,372). Plus 245 x 48 = 11,760.',
    },
    {
      in: { boarders: '2', board: '500', weeks: '26', people: '4', home: 'rent', rent: '400', supplement: '4800', transport: '600', cost: '245', rate: '17.5' },
      out: { 'Board received': '$26,000', 'Standard costs in total': '$17,340', 'Taxable income': '$8,660', 'Estimated tax': '$1,515.50' },
      why: '(20,800 - 4,800) x 2/4 x 26/52 = 4,000. Weekly 2 x 245 x 26 = 12,740. Plus 600 transport = 17,340. 26,000 - 17,340 = 8,660 x 17.5%.',
    },
    {
      in: { boarders: '3', people: '3' },
      error: 'Count yourself',
      why: 'Someone other than the boarders has to live there.',
    },
  ],
  "airbnb-income": [
    {
      in: { rate: "200", occupancy: "50", stay: "2", cleaning: "100", fee: "3", costs: "100", gst: "false", credit: "8", rent: "500" },
      out: { "Short-stay income a week after costs": "$460.00", "Compared with long-term rent": "$40.00 a week less", "Nights booked a year": "183", "Occupancy needed to match rent": "54%" },
      why: "Each night 200 x (1 - 0.03 + 0.08) - 50 = 160. 3.5 nights = 560, less 100 = 460. Break-even 600 / 1,120 = 54%.",
    },
    {
      in: { rate: "200", occupancy: "50", stay: "1", cleaning: "115", fee: "0", costs: "115", gst: "true", rent: "150" },
      out: { "Short-stay income a week after costs": "$250.00", "Compared with long-term rent": "$100.00 a week more" },
      why: "GST off 115 leaves 100. Night 200 - 100 = 100; 3.5 nights = 350, less 100 = 250.",
    },
    {
      in: { rate: "50", occupancy: "50", stay: "1", cleaning: "100", fee: "0", costs: "0", gst: "false", credit: "0", rent: "150" },
      out: { "Short-stay income a week after costs": "-$175.00", "Occupancy needed to match rent": "Cannot match it at this rate" },
      why: "Each night loses 50, x 3.5 = -175.",
    },
    {
      in: { rate: "100", occupancy: "50", stay: "1", cleaning: "0", fee: "0", costs: "0", gst: "false", credit: "0", rent: "800" },
      out: { "Occupancy needed to match rent": "Cannot match it at this rate" },
      why: "Even a full week earns 700, less than 800.",
    },
  ],
  "moving-house-cost": [
    {
      in: { volume: "30", distance: "25", capacity: "16", hire: "180", perKm: "1", helpers: "100", crew: "200", speed: "6" },
      out: { "Doing it yourself": "$380", "Hiring movers": "$1,200", "Cheaper option": "Yourself, by $820", "Truck trips": "2 return trips, 100 km", "Movers time": "6.0 hours" },
      why: "2 trips x 50 km = 100 km: 180 + 100 + 100 = 380. Movers 5 h + 1 h driving = 6 x 200.",
    },
    {
      in: { volume: "10", distance: "0", capacity: "16", hire: "400", perKm: "1", helpers: "0", crew: "100", speed: "5" },
      out: { "Cheaper option": "Movers, by $200", "Truck trips": "1 return trip, 0 km" },
      why: "Truck 400; movers 2 hours x 100 = 200.",
    },
  ],
  "flatmate-replacement": [
    {
      in: { rent: "210", bond: "840", paidTo: "2027-01-31", leave: "2027-01-24", arrive: "2027-02-01", owing: "50" },
      out: { "Pay the person leaving": "$1,000.00", "Rent refund": "$210.00", "Days the room is empty": "7 days", "Rent the flat has to cover": "$210.00" },
      why: "25 to 31 January is 7 paid days = 210 back. 840 + 210 - 50 = 1,000. Empty 25 to 31 January.",
    },
    {
      in: { rent: "210", bond: "100", paidTo: "2027-01-17", leave: "2027-01-24", arrive: "2027-01-25", owing: "0" },
      out: { "The person leaving still owes": "$110.00", "Rent still owed": "$210.00", "Days the room is empty": "0 days" },
      why: "7 unpaid days = 210, less the 100 bond = 110 still owed.",
    },
    {
      in: { leave: "2027-01-24", arrive: "2027-01-24" },
      error: "start after the last day",
      why: "Both would be paying for 24 January.",
    },
  ],
  "rent-week-pro-rata": [
    {
      in: { rent: "700", per: "7", from: "2027-02-03", to: "2027-02-14" },
      out: { "Rent to pay": "$1,200.00", "Days counted": "12 days", "Made up of": "1 full week and 5 days", "Next rent starts": "Monday, 15 February 2027" },
      why: "3 to 14 February is 12 days at 100.",
    },
    {
      in: { rent: "1400", per: "14", from: "2027-02-03", to: "2027-02-03" },
      out: { "Rent to pay": "$100.00", "Made up of": "0 full weeks and 1 day" },
      why: "One day of a 1,400 fortnight.",
    },
    {
      in: { from: "2027-02-03", to: "2027-02-02" },
      error: "on or after the first day",
      why: "The dates are the wrong way round.",
    },
  ],
  "landlord-compliance-cost": [
    {
      in: { heating: "3000", insulation: "2000", ventilation: "1000", moisture: "800", draughts: "1000", life: "15", rent: "600", increase: "10" },
      out: { "Weekly cost over its life": "$10.00", "Total cost": "$7,800", "Share of the weekly rent": "1.7%", "Weeks of rent to cover it": "13.0", "Payback from extra rent": "15.0 years" },
      why: "7,800 / 780 weeks = 10. 7,800 / 520 a year = 15.",
    },
    {
      in: { heating: "3000", insulation: "0", ventilation: "0", moisture: "0", draughts: "0", life: "10", rent: "600", increase: "0" },
      out: { "Total cost": "$3,000", "Payback from extra rent": "No extra rent entered" },
      why: "Only heating at 3,000, with no extra rent.",
    },
  ],
  "furnish-a-flat": [
    {
      in: { bedrooms: "2", bedroom: "1000", lounge: "2000", kitchen: "1000", laundry: "1000", used: "40", share: "50", people: "3" },
      out: { "Your budget": "$4,200", "All new": "$6,000", "All second-hand": "$2,400", "Each person pays": "$1,400" },
      why: "New 6,000. Half stays new 3,000, half at 40% = 1,200. 4,200 / 3 = 1,400.",
    },
    {
      in: { bedrooms: "0", bedroom: "1000", lounge: "1000", kitchen: "0", laundry: "0", used: "40", share: "0", people: "1" },
      out: { "Your budget": "$1,000", "Saved with your mix": "$0" },
      why: "Only a new lounge.",
    },
  ],
};
export default cases;
