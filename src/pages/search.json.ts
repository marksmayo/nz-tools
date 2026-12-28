import { CATEGORIES } from '../data/categories';
import { TOOLS, toolUrl } from '../registry';

const names = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
export const GET = () => new Response(JSON.stringify(TOOLS.map((t) => ({
  title: t.title, summary: t.summary, url: toolUrl(t), category: names[t.category], keywords: t.keywords.join(' '),
}))), { headers: { 'Content-Type': 'application/json' } });
