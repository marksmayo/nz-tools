import { money, pct } from '../../lib/format';
import { dollars } from '../../lib/saving-investing';
import { defineTool } from '../../lib/types';

const max = { max: 1_000_000_000 };

export default defineTool({
  slug: 'net-worth',
  category: 'saving-investing',
  title: 'Net worth calculator',
  summary: 'Add up what you own, take off what you owe, and see your net worth with and without your home.',
  keywords: ['net worth calculator nz', 'what am i worth', 'assets and liabilities', 'household net worth'],
  inputs: {
    home: dollars('Home and property', 750_000, { ...max, help: 'What it would sell for today. Rateable value is a rough guide.' }),
    kiwisaver: dollars('KiwiSaver', 35_000, max),
    savings: dollars('Bank savings', 12_000, max),
    investments: dollars('Shares, funds and business', 5000, max),
    vehicles: dollars('Cars, boats and valuables', 15_000, { ...max, help: 'What you could sell them for, not what you paid.' }),
    mortgage: dollars('Mortgages', 480_000, max),
    student: dollars('Student loan', 0, max),
    cards: dollars('Cards, car loans and other debt', 6000, max),
  },
  how: [
    'Net worth = everything you own less everything you owe. A minus figure is common early on, especially with a student loan.',
    'The number matters less than its direction. Work it out the same way once or twice a year and compare.',
    'Everyday belongings such as furniture and clothes are usually left out. KiwiSaver counts, though it is mostly locked in until 65 or a first home.',
  ],
  sources: ['sorted'],
  run({ home, kiwisaver, savings, investments, vehicles, mortgage, student, cards }) {
    const assets = home + kiwisaver + savings + investments + vehicles;
    const debts = mortgage + student + cards;
    const parts: [string, number][] = [
      ['Property', home], ['KiwiSaver', kiwisaver], ['Savings', savings], ['Investments', investments], ['Vehicles', vehicles],
      ['Mortgages', -mortgage], ['Student loan', -student], ['Other debt', -cards],
    ];
    const used = parts.filter(([, value]) => value !== 0);
    return {
      results: [
        { label: 'Net worth', value: money(assets - debts, 0) },
        { label: 'What you own', value: money(assets, 0) },
        { label: 'What you owe', value: money(debts, 0) },
        { label: 'Net worth without property', value: money(assets - home - (debts - mortgage), 0) },
        { label: 'Debt as a share of what you own', value: assets === 0 ? 'Nothing owned entered' : pct((debts / assets) * 100, 1) },
      ],
      tables: [{ caption: 'What makes it up', head: ['Item', 'Value'], rows: used.map(([name, value]) => [name, money(value, 0)]) }],
      charts: [{
        type: 'bar', title: 'Owned, owed and net worth', labels: ['Own', 'Owe', 'Net worth'], format: 'money',
        series: [{ name: 'Amount', values: [assets, debts, assets - debts] }],
      }],
    };
  },
});
