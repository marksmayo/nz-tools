import { payment } from '../../lib/finance';
import { money } from '../../lib/format';
import { dollars, percent, wholeYears, yearLabels, yearlyRate } from '../../lib/mortgages';
import { grow } from '../../lib/property';
import { defineTool, ToolError } from '../../lib/types';

export default defineTool({
  slug: 'rent-vs-buy',
  category: 'property',
  title: 'Rent vs buy calculator',
  summary: 'Compare where you would stand after years of buying a home against renting and investing the difference.',
  keywords: ['rent vs buy calculator nz', 'should i rent or buy', 'is it better to rent or buy', 'renting vs owning a home'],
  inputs: {
    price: dollars('House price', 750_000, { min: 1 }),
    deposit: dollars('Deposit', 150_000),
    buying: dollars('Buying costs', 8_000),
    rate: yearlyRate('Mortgage rate', 5.5),
    years: wholeYears('Loan term', 30),
    owning: dollars('Rates, insurance and upkeep', 11_000, { suffix: 'a year', help: 'An estimate to replace with your own figures.' }),
    rent: dollars('Rent for a similar home', 650, { suffix: 'a week' }),
    growth: yearlyRate('House price growth', 3, { min: -10, help: 'Growth, inflation and returns are guesses. Try a low and a high version.' }),
    inflation: yearlyRate('Rise in rent and owner costs', 2.5),
    invest: yearlyRate('Investment return after tax and fees', 4),
    selling: percent('Cost of selling', 3, { max: 20 }),
    stay: wholeYears('Years to compare', 10, { max: 30 }),
  },
  how: [
    'Both people start with the same cash. The buyer spends it on the deposit and buying costs. The renter invests it.',
    'Each month, whoever has the lower housing cost invests the difference, so both spend the same in total. Rent and owner costs rise once a year.',
    'The buyer ends with the house, less selling costs and the mortgage left, plus any investments. The renter ends with their investments. The result swings a lot with house price growth, and does not count the security of owning or the freedom of renting.',
  ],
  run(v) {
    if (v.deposit >= v.price) throw new ToolError('The deposit needs to be less than the house price.');
    const r = v.rate / 1200;
    const loan = v.price - v.deposit;
    const pay = payment(loan, r, v.years * 12);
    const back = (1 + v.invest / 100) ** (1 / 12);
    let balance = loan;
    let buyerFund = 0;
    let renterFund = v.deposit + v.buying;
    const worth = (year: number) => grow(v.price, v.growth, year) * (1 - v.selling / 100) - balance + buyerFund;
    const buy = [worth(0)];
    const rentLine = [renterFund];
    for (let m = 0; m < v.stay * 12; m++) {
      const year = Math.floor(m / 12);
      const repay = Math.min(pay, balance * (1 + r));
      const own = repay + grow(v.owning, v.inflation, year) / 12;
      const rent = (grow(v.rent, v.inflation, year) * 52) / 12;
      balance = balance * (1 + r) - repay;
      buyerFund = buyerFund * back + Math.max(0, rent - own);
      renterFund = renterFund * back + Math.max(0, own - rent);
      if (m % 12 === 11) {
        buy.push(worth(year + 1));
        rentLine.push(renterFund);
      }
    }
    const gap = buy[v.stay] - rentLine[v.stay];
    const ahead = buy.findIndex((_, i) => buy.slice(i).every((__, j) => buy[i + j] >= rentLine[i + j]));
    return {
      results: [
        { label: `Better off after ${v.stay} ${v.stay === 1 ? 'year' : 'years'}`, value: gap >= 0 ? 'Buying' : 'Renting' },
        { label: 'Better by', value: money(Math.abs(gap), 0) },
        { label: 'Net position if you buy', value: money(buy[v.stay], 0) },
        { label: 'Net position if you rent', value: money(rentLine[v.stay], 0) },
        { label: 'Buying pulls ahead from', value: ahead === -1 ? 'Not in this period' : `Year ${ahead}` },
        { label: 'Monthly mortgage repayment', value: money(pay, 0) },
      ],
      charts: [{
        type: 'line', title: 'Net position by year', labels: yearLabels(v.stay), xLabel: 'Years', format: 'money',
        series: [{ name: 'Buy', values: buy }, { name: 'Rent', values: rentLine }],
      }],
    };
  },
});
