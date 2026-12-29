export interface Entry { title: string; summary: string; url: string; category: string; keywords: string }
const LIMIT = 12;
/** Lower case, without macrons or apostrophes: "kings" finds King’s Birthday. */
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase();

/** The search index, made at build time. */
export async function loadIndex(): Promise<Entry[]> {
  const response = await fetch('/search.json');
  if (!response.ok) throw new Error(`Search index: ${response.status}`);
  return response.json();
}

/** Every word must match somewhere. Title matches rank above keywords, which rank above summaries. */
export function search(entries: Entry[], query: string, limit = LIMIT): Entry[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return entries
    .map((entry) => {
      const fields = [entry.title, entry.keywords, `${entry.summary} ${entry.category}`].map(plain);
      const scores = words.map((w) => {
        const at = fields.findIndex((f) => f.includes(w));
        return at < 0 ? 0 : [6, 3, 1][at] + (fields[0].startsWith(w) ? 2 : 0);
      });
      return { entry, score: scores.includes(0) ? 0 : scores.reduce((a, b) => a + b) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.length - b.entry.title.length)
    .slice(0, limit)
    .map((r) => r.entry);
}

export function mountSearch(root: HTMLElement, load: () => Promise<Entry[]>) {
  const input = root.querySelector('input') as HTMLInputElement;
  const list = root.querySelector('ul') as HTMLElement;
  const status = root.querySelector('[role="status"]') as HTMLElement;
  let entries: Promise<Entry[]> | undefined;
  // A failed download is forgotten, so the next key press tries again.
  const get = () => (entries ??= load().catch((e) => {
    entries = undefined;
    throw e;
  }));
  input.addEventListener('focus', () => { get().catch(() => {}); });
  input.addEventListener('input', async () => {
    const query = input.value;
    let found: Entry[];
    try {
      found = search(await get(), query);
    } catch {
      list.replaceChildren();
      status.textContent = 'Search did not load. Check your connection and try again.';
      return;
    }
    if (query !== input.value) return;
    list.replaceChildren(...found.map((f) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const small = document.createElement('small');
      a.href = f.url;
      a.textContent = f.title;
      small.textContent = f.category;
      a.append(small);
      li.append(a);
      return li;
    }));
    status.textContent = query.trim() === '' ? ''
      : found.length === 0 ? `No tools match "${query}". Try a shorter word.`
      : found.length === LIMIT ? `Best ${LIMIT} matches`
      : `${found.length} ${found.length === 1 ? 'tool' : 'tools'} found`;
  });
  root.querySelector('form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    list.querySelector('a')?.click();
  });
  root.dataset.ready = 'true';
}
