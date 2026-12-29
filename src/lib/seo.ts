/** Search engines cut titles at about 60 characters and treat very short ones as thin. */
export const pageTitle = (name: string) => {
  const title = `${name} | NZ Tools`;
  return title.length < 30 ? `${title}: free calculators` : title;
};
const EXTRAS = [
  ' Free New Zealand tool with no sign-up, and nothing you type leaves your browser.',
  ' Free New Zealand tool, with no sign-up needed.',
  ' Free, with no sign-up.',
];
/** Fill a short description towards the 160 characters a search result can show. */
export const describe = (summary: string) =>
  summary.length >= 120 ? summary : summary + EXTRAS.find((x) => summary.length + x.length <= 160);

export interface Crumb { name: string; path: string }
/** Schema.org breadcrumb trail, from the home page to the current page. */
export const breadcrumbs = (site: URL, trail: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((c, i) => ({
    '@type': 'ListItem', position: i + 1, name: c.name, item: new URL(c.path, site).href,
  })),
});
/** JSON for a script tag. "<" is escaped so that text can never close the tag. */
export const jsonLd = (nodes: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');

/** "Inland Revenue: GST" -> "Inland Revenue". Publishers with one source go under "Other". */
export function byPublisher<T extends { name: string }>(sources: T[]): { publisher: string; sources: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const s of sources) {
    const key = s.name.split(':')[0];
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  const all = [...groups].map(([publisher, list]) => ({ publisher, sources: list }));
  const many = all.filter((g) => g.sources.length > 1).sort((a, b) => b.sources.length - a.sources.length);
  return [...many, { publisher: 'Other publishers', sources: all.filter((g) => g.sources.length === 1).flatMap((g) => g.sources) }];
}
