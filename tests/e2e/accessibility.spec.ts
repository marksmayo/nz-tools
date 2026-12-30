import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { KINDS } from './pages';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every kind of page is accessible in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    for (const url of [...KINDS, '/no-such-page/']) {
      await page.goto(url);
      const box = page.getByRole('searchbox');
      if (await box.count() > 0) {
        await page.locator('#search[data-ready]').waitFor();
        await box.fill('tax');
        await expect(page.locator('#search li').first()).toBeVisible();
      }
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(violations.map((v) => `${url} ${v.id}: ${v.nodes[0].html}`)).toEqual([]);
    }
  });
}
test('a problem with an input is tied to it', async ({ page }) => {
  await page.goto('/mortgages/mortgage-repayment/');
  await page.locator('#tool[data-ready]').waitFor();
  const loan = page.getByLabel('Loan amount', { exact: true });
  await loan.fill('lots');
  await expect(loan).toHaveAttribute('aria-invalid', 'true');
  await expect(loan).toHaveAccessibleDescription(/Enter a number/);
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
});
test('screen readers hear the new answer after typing stops', async ({ page }) => {
  await page.goto('/mortgages/mortgage-repayment/');
  await page.locator('#tool[data-ready]').waitFor();
  const spoken = page.locator('#tool .spoken');
  await expect(spoken).toHaveRole('status');
  await expect(spoken).toBeEmpty();
  await page.getByLabel('Loan amount', { exact: true }).fill('300000');
  await expect(spoken).toContainText(await page.locator('.headline dd').innerText());
});
test('the first Tab skips past the header', async ({ page }) => {
  await page.goto('/mortgages/mortgage-repayment/');
  await page.locator('#tool[data-ready]').waitFor();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement!.closest('main') !== null)).toBe(true);
});
test('a tool works by keyboard alone, with a visible focus ring', async ({ page }) => {
  await page.goto('/mortgages/mortgage-repayment/');
  await page.locator('#tool[data-ready]').waitFor();
  const before = await page.locator('.headline dd').innerText();
  await page.getByLabel('Loan amount', { exact: true }).focus();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('123456');
  await expect(page.locator('.headline dd')).not.toHaveText(before);
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const now = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      const wrap = getComputedStyle(el.closest('.affix') ?? el);
      return { reset: el.dataset.action === 'reset', ring: [s, wrap].some((x) => (x.outlineStyle !== 'none' && parseFloat(x.outlineWidth) > 0) || x.boxShadow !== 'none'), html: el.outerHTML.slice(0, 100) };
    });
    expect(now.ring, now.html).toBe(true);
    if (now.reset) break;
    expect(i, 'the Reset button was never reached').toBeLessThan(29);
  }
  await page.keyboard.press('Enter');
  await expect(page.locator('.headline dd')).toHaveText(before);
});
test('text can be spaced out or zoomed without loss', async ({ page }) => {
  // 320 pixels wide is the same as 400% zoom on a 1280 pixel screen.
  await page.setViewportSize({ width: 320, height: 640 });
  for (const url of KINDS) {
    await page.goto(url);
    await page.evaluate(() => { for (const el of document.querySelectorAll<HTMLElement>('p, li, dt, dd, label, a')) Object.assign(el.style, { lineHeight: '1.5', letterSpacing: '0.12em', wordSpacing: '0.16em' }); });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
  }
});
test('motion is off for people who ask for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const url of ['/', '/mortgages/mortgage-repayment/']) {
  await page.goto(url);
  await page.locator('#tool[data-ready]').waitFor();
  await page.getByLabel('Loan amount', { exact: true }).fill('123456');
  const moving = await page.evaluate(() => [...document.querySelectorAll('*')].filter((el) => {
    const s = getComputedStyle(el);
    return [s.transitionDuration, s.animationDuration].some((d) => d.split(',').some((t) => parseFloat(t) > 0.01));
  }).map((el) => el.outerHTML.slice(0, 80)));
  expect(moving).toEqual([]);
  }
});
