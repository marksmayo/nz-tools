import { expect, test } from '@playwright/test';
import { KINDS } from './pages';

test('every kind of page sends the security headers', async ({ request }) => {
  for (const path of [...KINDS, '/no-such-page/', '/search.json']) {
    const h = (await request.get(path)).headers();
    expect(h['content-security-policy'], path).toContain("default-src 'self'");
    expect(h['content-security-policy'], path).not.toContain('unsafe');
    expect(h['x-frame-options'], path).toBe('DENY');
    expect(h['x-content-type-options'], path).toBe('nosniff');
    expect(h['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy'], path).toContain('geolocation=()');
  }
});
test('the browser blocks scripts that are not part of the site', async ({ page }) => {
  await page.goto('/');
  const ran = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
    return 'injected' in window;
  });
  expect(ran).toBe(false);
});
test('text typed or linked into a tool is never run as code', async ({ page }) => {
  const attack = '<img src=x onerror="window.injected=true">, 10, 1';
  await page.goto(`/renting/flat-rent-split/#rooms=${encodeURIComponent(attack)}`);
  await page.locator('#tool[data-ready]').waitFor();
  await expect(page.locator('.result')).toContainText('<img src=x');
  expect(await page.locator('.result img').count()).toBe(0);
  expect(await page.evaluate(() => 'injected' in window)).toBe(false);
});
test('nothing is stored, and nothing is sent to other sites', async ({ page, context, baseURL }) => {
  const others: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL!) && !r.url().startsWith('data:')) others.push(r.url()); });
  for (const path of KINDS) await page.goto(path, { waitUntil: 'networkidle' });
  expect(others).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
