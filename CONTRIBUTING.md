# Writing a tool

One tool is one file, `src/tools/<category>/<slug>.ts`, plus worked examples in `tests/cases/<category>.ts`.
Read `src/lib/types.ts` first, then `src/tools/mortgages/mortgage-repayment.ts` as the model.
The planned list is `docs/catalogue.txt` (`slug|title|purpose`).

## Tool rules

- `slug`, `category` and the file name must match the catalogue. Titles can be polished.
- `run()` is pure: no `Date.now()`, no `Math.random()`, no network, no DOM. Use a date input with default `'today'` when the current date matters.
- Reuse the shared libraries: `format`, `finance`, `tax`, `dates`, `geo`, `sun`, and `data/rates`, `data/towns`. Do not re-implement them. Code shared inside one category goes in `src/lib/<category>.ts` (for example `src/lib/food-cooking.ts`).
- Units belong in field `suffix`/`prefix`; formatting belongs to `format.ts`. The first result is the headline answer. Keep result labels short, unique and stable.
- `min`/`max`/`integer` on fields do the validation. Throw `ToolError('plain message saying how to fix it')` only for combinations of valid inputs that have no answer. No NaN or Infinity may reach the page.
- Add a chart where a trend or comparison helps (at most 4 series, never two scales) and a table where a breakdown helps. Never plot more than about 60 labels.
- Each tool must answer its own question. If two would be the same calculation with a new label, make them genuinely different.
- Every branch must be reachable: coverage must be at least 99%, aim for 100%, with no ignore comments and no defensive dead code.

## Facts and figures

- Official figures come from `src/data/rates.ts`. Others need a source you actually checked. State what applies and from when in `how`, and list `sources` ids from `src/data/sources.ts`.
- If you cannot confirm a figure, make it an input with a sensible default and say in `help` that it is an estimate to replace. Never present a guess as official.
- Health, legal, tax and safety tools say in `notes` or `how` what they leave out and who to ask.

## Writing

Plain New Zealand English, sentence case, no hype. Correct macrons (Māori, Taupō, whānau). No em dashes. `summary` is 40 to 160 characters. `keywords` are real search phrases.

## Worked examples

- At least 2 per tool; add more until coverage is at least 99%. The same examples drive the unit test and the Chrome test.
- Add `note` to check text under the result. Inputs are the raw strings a person types; select and multi use option keys; checkbox is `'true'`/`'false'`. Every date field that defaults to `'today'` must be set.
- Derive each expected value yourself (by hand, a separate calculation or a published example) and write the working in `why`. Never paste in what the tool printed. If they disagree, find out which is wrong.
- Use `error` for inputs that should be refused.

## Checks

```sh
CAT=mortgages npx vitest run --coverage   # one category, must reach 99%
npm run dates                             # note what changed, for the sitemap
npm run check                             # types
npm test                                  # everything
npm run build && npm run e2e              # Chromium; PW_CHANNEL=chrome uses Google Chrome
```
