import { describe, expect, it } from 'vitest';
import { appCategory, breadcrumbs, byPublisher, describe as describePage, jsonLd, ownership, pageTitle } from '../../src/lib/seo';
import { GET as llms } from '../../src/pages/llms.txt';
import { GET as robots } from '../../src/pages/robots.txt';
import { TOOLS, toolUrl } from '../../src/registry';

const site = new URL('https://example.nz');

describe('search engine details', () => {
  it('makes titles that are neither thin nor cut off', () => {
    expect(pageTitle('Mortgage repayment calculator')).toBe('Mortgage repayment calculator | NZ Tools');
    expect(pageTitle('Driving')).toBe('Driving | NZ Tools: free calculators');
    for (const t of TOOLS) expect(pageTitle(t.title).length, t.slug).toBeLessThanOrEqual(65);
  });
  it('fills short descriptions without going over the limit', () => {
    expect(describePage('x'.repeat(130))).toHaveLength(130);
    for (let n = 1; n <= 160; n++) {
      const text = describePage('x'.repeat(n));
      expect(text.startsWith('x'.repeat(n))).toBe(true);
      expect(text.length).toBeLessThanOrEqual(160);
    }
    expect(describePage('Short.')).toContain('nothing you type leaves your browser');
  });
  it('builds a breadcrumb trail from the home page', () => {
    expect(breadcrumbs(site, [{ name: 'Tax', path: '/tax/' }]).itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://example.nz/' },
      { '@type': 'ListItem', position: 2, name: 'Tax', item: 'https://example.nz/tax/' },
    ]);
  });
  it('keeps structured data inside its script tag', () => {
    const text = jsonLd([{ name: '</script><b>' }]);
    expect(text).not.toContain('<');
    expect(JSON.parse(text)['@graph'][0].name).toBe('</script><b>');
  });
  it('groups sources by publisher, biggest first', () => {
    const names = (['IRD: a', 'NZTA: a', 'IRD: b', 'NZTA: b', 'IRD: c', 'LINZ: a']).map((name) => ({ name }));
    expect(byPublisher(names).map((g) => [g.publisher, g.sources.length])).toEqual([['IRD', 3], ['NZTA', 2], ['Other publishers', 1]]);
  });
  it('names the kind of app, and proves ownership only when given a code', () => {
    expect(appCategory('mortgages')).toBe('FinanceApplication');
    expect(appCategory('food-cooking')).toBe('LifestyleApplication');
    expect(ownership({})).toEqual([]);
    expect(ownership({ GOOGLE_SITE_VERIFICATION: 'g', BING_SITE_VERIFICATION: 'b' })).toEqual([{ name: 'google-site-verification', content: 'g' }, { name: 'msvalidate.01', content: 'b' }]);
  });
  it('points crawlers at the sitemap', async () => {
    const text = await robots({ site }).text();
    expect(text).toContain('User-agent: *\nAllow: /');
    expect(text).toContain('Sitemap: https://example.nz/sitemap-index.xml');
  });
  it('lists every tool for AI assistants', async () => {
    const text = await llms({ site }).text();
    for (const t of TOOLS) expect(text).toContain(`(https://example.nz${toolUrl(t)})`);
  });
});
