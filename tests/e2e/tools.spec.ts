import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Cases } from '../../src/lib/types';

const dir = new URL('../cases/', import.meta.url);

async function enter(page: Page, id: string, value: string) {
  const box = page.locator(`[data-field="${id}"]`);
  const type = (await box.getAttribute('class'))!.split(' ')[1];
  if (type === 'multi') {
    const wanted = value.split(',');
    for (const input of await box.locator('input').all()) await input.setChecked(wanted.includes(await input.inputValue()));
  } else if (type === 'checkbox') await box.locator('input').setChecked(value === 'true');
  else if (type === 'select') await box.locator('select').selectOption(value);
  else await box.locator('input, textarea').fill(value);
}

for (const file of readdirSync(dir).sort()) {
  const category = file.replace('.ts', '');
  const cases: Cases = (await import(new URL(file, dir).href)).default;
  test.describe(category, () => {
    for (const [slug, list] of Object.entries(cases)) {
      test(slug, async ({ page }) => {
        const problems: string[] = [];
        page.on('pageerror', (e) => problems.push(e.message));
        page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
        await page.goto(`/${category}/${slug}/`);
        await expect(page.locator('[data-ready]#tool')).toBeVisible();
        await expect(page.locator('h1')).toBeVisible();
        await expect(page.locator('.headline dd')).not.toBeEmpty();
        for (const c of list) {
          await page.getByRole('button', { name: 'Reset' }).click();
          for (const [id, value] of Object.entries(c.in)) await enter(page, id, value);
          if (c.error !== undefined) {
            await expect(page.locator('#tool')).toContainText(c.error);
            await expect(page.locator('.result')).toBeHidden();
          } else {
            for (const [label, value] of Object.entries(c.out!)) {
              await expect(page.locator(`.result [data-result="${label.replace(/"/g, '\\"')}"] dd`)).toHaveText(value);
            }
            if (c.note !== undefined) await expect(page.locator('.result')).toContainText(c.note);
          }
        }
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
        await page.setViewportSize({ width: 360, height: 740 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'fits a phone').toBeLessThanOrEqual(0);
        expect(problems).toEqual([]);
      });
    }
  });
}
