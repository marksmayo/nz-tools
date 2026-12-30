# NZ Tools

500 free calculators and tools made for New Zealanders, in 20 topics: tax and pay, KiwiSaver, mortgages, property, renting, family support, work and leave, business, investing, household budgets, power, driving, travel, dates, the outdoors, DIY, farm and garden, health, food, and learning.

Everything runs in the browser. Nothing a visitor types is sent or stored.

## Run it

Needs Node 22.12 or later.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
```

## Test it

```sh
npm run check      # types
npm test           # unit tests; fails below 99% coverage
npx playwright install chrome
npm run build && PW_CHANNEL=chrome npm run e2e
```

Every tool has at least two worked examples in `tests/cases/`, each with its working. The same examples drive the unit tests and a Chrome test that fills in the real page. Coverage is measured on all TypeScript in `src/`. Astro templates are covered by the browser tests, not the coverage figure.

The rest of the browser tests check the whole site, served with the headers in `vercel.json`:

| Test | What it guards |
|---|---|
| `tests/unit/limits.test.ts` | Every tool at the edges of its inputs: no crash, `NaN` or endless wait |
| `tests/unit/examples.test.ts` | Worked examples, topic questions, and that change dates are current |
| `tests/e2e/seo.spec.ts` | Titles, descriptions, headings, structured data, share images and links on every page |
| `tests/e2e/accessibility.spec.ts` | WCAG 2.2 AA in light and dark, keyboard use, screen reader messages, zoom |
| `tests/e2e/performance.spec.ts` | Download budgets, load time and layout shift on a slow phone |
| `tests/e2e/security.spec.ts` | Security headers, no injected code, nothing stored or sent elsewhere |

## How it fits together

| Path | What it holds |
|---|---|
| `src/tools/<topic>/<slug>.ts` | One tool: inputs, calculation, explanation, sources |
| `src/data/rates.ts` | Official rates and thresholds |
| `src/data/sources.ts` | Where figures come from, and the date they apply from |
| `src/lib/` | Tax, finance, date, sun, map, chart and formatting code |
| `src/client/` | Browser code for tool pages and search |
| `docs/catalogue.txt` | The planned list of tools |
| `docs/research.md` | What people search for and struggle with, and how that shaped the list |

See [CONTRIBUTING.md](CONTRIBUTING.md) to add or change a tool.

## Keep it current

Official figures change on set dates. Update `rates.ts` and the `asAt` date in `sources.ts`, then fix the worked examples that change.

- **1 April:** tax brackets, ACC levy, student loan threshold, minimum wage, Working for Families, NZ Super and benefits
- **1 July:** paid parental leave, KiwiSaver government contribution year, council rates and levies
- **As announced:** OCR, LVR and DTI limits, road user charges, kilometre rates (about June)

Some figures are also set inside individual tools. Search `src/tools` for the year to find them.

## Search engines

- **Examples:** each tool page has a table of answers written at build time, unless the answer depends on today's date. `src/data/examples.ts` picks a better input to vary where the first number is a poor choice.
- **Dates:** run `npm run dates` after changing a tool or a source. It updates the date on the page, in the sitemap and in the structured data. A unit test fails if you forget.
- **Images:** run `npm run images` after changing a topic's name, icon or colour. It redraws the share images and icons.
- **Bing and others:** the last step of CI on `main` sends changed addresses to [IndexNow](https://www.indexnow.org). Google reads the sitemap instead.
- **Ownership:** set `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` in Vercel to the codes from Google Search Console and Bing Webmaster Tools, then redeploy.

## Deploy to Vercel

Import the repository in Vercel. `vercel.json` sets the framework, and no environment variables are needed. Set `SITE_URL` only if the canonical address should differ from the Vercel production domain.

## Disclaimer

General information only, not financial, tax, legal or medical advice.
