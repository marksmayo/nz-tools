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
  const topics = await page.locator('.topics a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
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
  await page.getByLabel('Loan amount', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.locator('.copied')).toHaveText('Link copied');
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toContain('#loan=123456');
  const other = await context.newPage();
  const requested: string[] = [];
  other.on('request', (r) => requested.push(r.url()));
  await other.goto(url);
  await expect(other.getByLabel('Loan amount', { exact: true })).toHaveValue('123456');
  expect(requested.filter((r) => new URL(r).search.includes('123456'))).toEqual([]);
});
test('pages fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const url of ['/', '/tools/', '/about/', '/privacy/', '/mortgages/', '/tax-pay/paye-calculator/', '/mortgages/mortgage-repayment/']) {
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
  }
});
test('an unknown address gets the not found page', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response!.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('No track here');
});
test('the home page calculator works in place', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tool[data-ready]').waitFor();
  await page.getByLabel('Loan amount', { exact: true }).fill('300000');
  await expect(page.locator('.headline dd')).toHaveText('$785.79');
  await page.getByRole('link', { name: 'Full calculator' }).click();
  await expect(page).toHaveURL(/\/mortgages\/mortgage-repayment\/$/);
});
test('the header search works on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/mortgages/mortgage-repayment/');
  await page.locator('#search[data-ready]').waitFor();
  await page.getByRole('searchbox').fill('firewood');
  await page.locator('.found a').first().click();
  await expect(page).toHaveURL(/firewood/);
});
test('a shared link opened in the same tab updates the tool', async ({ page }) => {
  await page.goto('/mortgages/mortgage-repayment/#loan=300000');
  await page.locator('#tool[data-ready]').waitFor();
  await expect(page.getByLabel('Loan amount', { exact: true })).toHaveValue('300000');
  await page.goto('/mortgages/mortgage-repayment/#loan=450000');
  await expect(page.getByLabel('Loan amount', { exact: true })).toHaveValue('450000');
});
test('the road in the footer moves with the page', async ({ page }) => {
  await page.goto('/');
  const road = () => page.evaluate(() => getComputedStyle(document.querySelector('footer')!, '::before').backgroundPositionX);
  const footer = await page.locator('footer').evaluate((f) => (f as HTMLElement).offsetTop - innerHeight);
  await page.evaluate((y) => scrollTo(0, y + 50), footer);
  const before = await road();
  await page.evaluate((y) => scrollTo(0, y + 350), footer);
  await expect.poll(road).not.toBe(before);
  // One dash and one gap, repeated. Painted as a single wide strip, the join showed as it moved.
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('footer')!, '::before').backgroundSize)).toBe('112px 100%');
});
test('search explains a failed download and recovers', async ({ page }) => {
  await page.route('**/search.json', (route) => route.abort());
  await page.goto('/');
  await page.locator('#search[data-ready]').waitFor();
  await page.getByRole('searchbox').fill('mortgage');
  await expect(page.locator('#search [role="status"]')).toContainText('Search did not load');
  await page.unroute('**/search.json');
  await page.getByRole('searchbox').fill('mortgage repayment');
  await expect(page.locator('#search li').first()).toContainText('Mortgage repayment calculator');
});
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('pages still read well and nothing typed goes into the address', async ({ page }) => {
    await page.goto('/mortgages/mortgage-repayment/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByText('This tool needs JavaScript')).toBeVisible();
    await page.getByLabel('Loan amount', { exact: true }).fill('123456');
    await page.getByLabel('Loan amount', { exact: true }).press('Enter');
    expect(page.url()).not.toContain('123456');
    await page.goto('/');
    await page.getByRole('searchbox').press('Enter');
    await expect(page).toHaveURL(/\/tools\//);
    await expect(page.locator('.index li')).toHaveCount(500);
  });
});
