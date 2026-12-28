import { expect, test } from '@playwright/test';

test('search finds a tool and opens it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('500 tools for life in Aotearoa');
  await expect(page.locator('#search[data-ready]')).toBeVisible();
  await page.getByRole('searchbox').fill('mortgage repayment');
  await expect(page.locator('#search li').first()).toContainText('Mortgage repayment calculator');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/\/mortgages\/mortgage-repayment\/$/);
});
test('every topic page is linked and lists its 25 tools', async ({ page }) => {
  await page.goto('/');
  const topics = await page.locator('.signs a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(topics).toHaveLength(20);
  for (const href of topics) {
    await page.goto(href);
    await expect(page.locator('.cards li')).toHaveCount(25);
  }
});
test('the full list links to 500 working pages', async ({ page, request }) => {
  await page.goto('/tools/');
  const links = await page.locator('.index li a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(new Set(links).size).toBe(500);
  const statuses = await Promise.all(links.map(async (l) => (await request.get(l)).status()));
  expect(statuses.every((s) => s === 200)).toBe(true);
});
test('a shared link restores the inputs and keeps them out of server requests', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/mortgages/mortgage-repayment/');
  await page.locator('#tool[data-ready]').waitFor();
  await page.getByLabel('Loan amount').fill('123456');
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.locator('.copied')).toHaveText('Link copied');
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toContain('#loan=123456');
  const other = await context.newPage();
  const requested: string[] = [];
  other.on('request', (r) => requested.push(r.url()));
  await other.goto(url);
  await expect(other.getByLabel('Loan amount')).toHaveValue('123456');
  expect(requested.filter((r) => new URL(r).search.includes('123456'))).toEqual([]);
});
test('pages fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const url of ['/', '/tools/', '/about/', '/mortgages/', '/tax-pay/paye-calculator/', '/mortgages/mortgage-repayment/']) {
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
  }
});
test('an unknown address gets the not found page', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response!.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('No track here');
});
