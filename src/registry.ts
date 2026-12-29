import { CATEGORIES, GROUPS } from './data/categories';
import type { Tool } from './lib/types';

const modules = import.meta.glob<{ default: Tool }>('./tools/*/*.ts', { eager: true });
/** Every tool on the site, in title order. Build-time and test use only: it loads all tools. */
export const TOOLS: Tool[] = Object.values(modules).map((m) => m.default)
  .sort((a, b) => a.title.localeCompare(b.title));
export const toolUrl = (t: Pick<Tool, 'category' | 'slug'>) => `/${t.category}/${t.slug}/`;
export const byCategory = CATEGORIES.map((c) => ({ ...c, tools: TOOLS.filter((t) => t.category === c.id) }));
export const byGroup = GROUPS.map((g) => ({ ...g, topics: g.ids.flatMap((id) => byCategory.filter((c) => c.id === id)) }));
export const related = (tool: Tool, count = 6) => {
  const words = new Set(tool.keywords.join(' ').toLowerCase().split(/\W+/).filter((w) => w.length > 3));
  const score = (t: Tool) => t.keywords.join(' ').toLowerCase().split(/\W+/).filter((w) => words.has(w)).length;
  return TOOLS.filter((t) => t.category === tool.category && t !== tool)
    .sort((a, b) => score(b) - score(a)).slice(0, count);
};
