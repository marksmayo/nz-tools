import { expect, test } from '@playwright/test';
import { sitemapPaths } from './pages';

const unescape = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('every page has what search engines need', async ({ request }) => {
  const paths = await sitemapPaths(request);
  expect(paths.length).toBe(524); // home, 20 topics, 500 tools, all tools, about and privacy
  const robots = await (await request.get('/robots.txt')).text();
  const site = new URL(/Sitemap: (.*)/.exec(robots)![1]).origin;
  const problems: string[] = [];
  const seen = { title: new Map<string, string>(), description: new Map<string, string>() };
  const linked = new Set<string>();
  const known = new Set(paths);
  let examples = 0;
  const images = new Set<string>();
  const check = async (path: string) => {
    const say = (text: string) => problems.push(`${path}: ${text}`);
    const response = await request.get(path);
    if (response.status() !== 200) say(`status ${response.status()}`);
    const html = await response.text();
    const first = (re: RegExp) => unescape(re.exec(html)?.[1] ?? '');
    const title = first(/<title>(.*?)<\/title>/);
    const description = first(/<meta name="description" content="(.*?)"/);
    if (title.length < 30 || title.length > 65) say(`title is ${title.length} characters`);
    if (description.length < 70 || description.length > 165) say(`description is ${description.length} characters`);
    for (const [kind, text] of [['title', title], ['description', description]] as const) {
      if (seen[kind].has(text)) say(`same ${kind} as ${seen[kind].get(text)}`);
      seen[kind].set(text, path);
    }
    if (first(/<link rel="canonical" href="(.*?)"/) !== site + path) say('wrong canonical address');
    if (!html.includes('<html lang="en-NZ">')) say('no language');
    if ([...html.matchAll(/<h1[\s>]/g)].length !== 1) say('needs exactly one h1');
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    if (levels.some((l, i) => i > 0 && l > levels[i - 1] + 1)) say(`headings skip a level: ${levels}`);
    if (first(/<meta name="robots" content="(.*?)"/) !== 'max-image-preview:large, max-snippet:-1') say('wrong robots setting');
    if (html.includes('<section class="examples">')) examples++;
    images.add(new URL(first(/<meta property="og:image" content="(.*?)"/)).pathname);
    if (/<img(?![^>]*\balt=)/.test(html)) say('has an image with no alt text');
    if (/<script(?![^>]*(\bsrc=|application\/ld\+json))/.test(html)) say('has an inline script, which the security policy blocks');
    for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) if (!html.includes(`property="${p}"`)) say(`no ${p}`);
    const graph = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1] ?? '{"@graph":[]}')['@graph'] as { '@type': string; '@id'?: string; dateModified?: string; itemListElement?: { item: string }[] }[];
    if (!graph.some((n) => n['@id'] === site + path)) say('structured data does not describe this page');
    if (path.split('/').length === 4 && graph.find((n) => n['@id'] === site + path)?.dateModified !== /<time datetime="(.*?)"/.exec(html)?.[1]) say('dates on the page and in structured data differ');
    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList')?.itemListElement;
    if (path !== '/' && crumbs?.at(-1)?.item !== site + path) say('breadcrumbs do not end here');
    for (const m of html.matchAll(/<a [^>]*href="(\/[^"#]*)/g)) linked.add(m[1]);
    for (const c of crumbs ?? []) linked.add(new URL(c.item).pathname);
  };
  for (let i = 0; i < paths.length; i += 25) await Promise.all(paths.slice(i, i + 25).map(check));
  for (const l of linked) if (!known.has(l)) problems.push(`link to ${l}, which is not a page`);
  for (const p of paths) if (!linked.has(p)) problems.push(`${p}: nothing links here`);
  for (const i of images) if ((await request.get(i)).headers()['content-type'] !== 'image/png') problems.push(`share image ${i} is missing`);
  expect(images.size).toBe(21); // one for each topic, and one for everything else
  expect(examples).toBeGreaterThan(300);
  expect(problems).toEqual([]);
});
test('the not found page stays out of search results', async ({ request }) => {
  const response = await request.get('/no-such-page/');
  expect(response.status()).toBe(404);
  const html = await response.text();
  expect(html).toContain('<meta name="robots" content="noindex"');
  expect(html).not.toContain('rel="canonical"');
  expect(await sitemapPaths(request)).not.toContain('/404/');
});
test('answers are in the page before any script runs', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/mortgages/mortgage-repayment/');
  await expect(page.getByRole('row', { name: '$600,000 $1,571.58' })).toBeVisible();
});
test('the sitemap says when tools and topics changed', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  const today = new Date(Date.now() + 86_400_000).toISOString();
  const dates = [...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]);
  expect(dates).toHaveLength(520);
  expect(dates.filter((d) => d < '2026-12-01' || d > today)).toEqual([]);
});
test('crawlers and phones get their files', async ({ request }) => {
  for (const [path, type] of [['/robots.txt', 'text/plain'], ['/llms.txt', 'text/plain'], ['/og.png', 'image/png'], ['/apple-touch-icon.png', 'image/png'], ['/favicon.svg', 'image/svg+xml'], ['/search.json', 'application/json'], ['/favicon.ico', 'image/x-icon'], ['/icon-512.png', 'image/png'], ['/site.webmanifest', 'application/manifest+json']]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).toContain(type);
  }
});
