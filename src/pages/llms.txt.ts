import type { APIContext } from 'astro';
import { byGroup, TOOLS, toolUrl } from '../registry';

/** A plain list of the site for AI assistants: https://llmstxt.org */
export const GET = ({ site }: Pick<APIContext, 'site'>) => {
  const link = (name: string, path: string, about: string) => `- [${name}](${new URL(path, site).href}): ${about}`;
  const text = [
    '# NZ Tools',
    `> ${TOOLS.length} free calculators and tools for New Zealand: tax, mortgages, KiwiSaver, leave, driving, the outdoors, cooking and more. Every tool runs in the browser, and explains its method. Official figures link to their source, with a date.`,
    'Results are general information, not financial, tax, legal or medical advice. Check the linked source before relying on a figure.',
    ...byGroup.flatMap((g) => g.topics).map((c) =>
      [`## ${c.name}`, ...c.tools.map((t) => link(t.title, toolUrl(t), t.summary))].join('\n')),
  ];
  return new Response(`${text.join('\n\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
