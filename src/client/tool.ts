import { renderOutput } from '../lib/render';
import { defaultRaw, isShown, runTool, type Raw } from '../lib/run';
import type { Tool } from '../lib/types';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const controls = (form: HTMLFormElement, id: string) =>
  [...form.querySelectorAll<Control>(`[name="${id}"]`)];

export function readForm(form: HTMLFormElement, tool: Tool): Raw {
  const raw: Raw = {};
  for (const [id, field] of Object.entries(tool.inputs)) {
    const els = controls(form, id);
    if (field.type === 'multi') {
      raw[id] = els.filter((el) => (el as HTMLInputElement).checked).map((el) => el.value).join(',');
    } else if (field.type === 'checkbox') raw[id] = String((els[0] as HTMLInputElement).checked);
    else raw[id] = els[0].value;
  }
  return raw;
}
export function writeForm(form: HTMLFormElement, tool: Tool, raw: Raw) {
  for (const [id, field] of Object.entries(tool.inputs)) {
    if (!(id in raw)) continue;
    for (const el of controls(form, id)) {
      if (field.type === 'multi') (el as HTMLInputElement).checked = raw[id].split(',').includes(el.value);
      else if (field.type === 'checkbox') (el as HTMLInputElement).checked = raw[id] === 'true';
      else el.value = raw[id];
    }
  }
}
export const defaults = (tool: Tool): Raw =>
  Object.fromEntries(Object.entries(tool.inputs).map(([id, f]) => [id, defaultRaw(f)]));
/**
 * Values that differ from the defaults, for the URL fragment. A fragment never leaves the browser,
 * so pay and personal details do not end up in server logs. A date that starts as today is always
 * included, because the default will be a different day when the link is opened.
 */
export function shareFragment(tool: Tool, raw: Raw): string {
  const base = defaults(tool);
  const moves = (id: string) => (tool.inputs[id] as { default: unknown }).default === 'today';
  return new URLSearchParams(Object.entries(raw).filter(([k, v]) => v !== base[k] || moves(k))).toString();
}

/** Roll the digits that changed, like an odometer, then put the plain text back. */
export function rollDigits(el: HTMLElement, before: string) {
  const now = el.textContent as string;
  if (now === before || el.classList.contains('long')) return;
  // Compare from the right, so $999 to $1,000 lines up cents with cents.
  const shift = before.length - now.length;
  el.replaceChildren(...[...now].map((c, i) => {
    if (!/\d/.test(c) || c === before[i + shift]) return c;
    const span = document.createElement('span');
    span.className = 'roll';
    span.textContent = c;
    return span;
  }));
  setTimeout(() => { if (el.isConnected) el.textContent = now; }, 400);
}

function hover(result: HTMLElement) {
  result.addEventListener('pointermove', (ev) => {
    const hit = (ev.target as Element).closest<SVGElement>('.hit');
    result.querySelectorAll<HTMLElement>('.tip').forEach((t) => { t.hidden = true; });
    if (!hit) return;
    const plot = hit.closest('.plot') as HTMLElement;
    const tip = plot.querySelector('.tip') as HTMLElement;
    tip.textContent = hit.dataset.tip as string;
    tip.hidden = false;
    const x = Number(hit.dataset.x);
    tip.style.left = `${Math.max(0, Math.min(x + 10, plot.clientWidth - tip.offsetWidth))}px`;
  });
  result.addEventListener('pointerleave', () => {
    result.querySelectorAll<HTMLElement>('.tip').forEach((t) => { t.hidden = true; });
  });
}

/** Input values in the address, or undefined when the fragment is something else, such as #main. */
export function readFragment(tool: Tool, hash: string): Raw | undefined {
  const found = [...new URLSearchParams(hash.slice(1))].filter(([id]) => Object.hasOwn(tool.inputs, id));
  return found.length > 0 ? Object.fromEntries(found) : undefined;
}

/** Bring a server-rendered tool page to life. */
export function mountTool(root: HTMLElement, tool: Tool) {
  const form = root.querySelector('form') as HTMLFormElement;
  const result = root.querySelector('.result') as HTMLElement;
  const problem = root.querySelector('.problem') as HTMLElement;
  const status = root.querySelector('.copied') as HTMLElement;
  const spoken = root.querySelector('.spoken') as HTMLElement;
  /** Room for a chart, in pixels. */
  const room = () => Math.max(280, Math.min(result.clientWidth || 640, 760));
  let drawn = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** Tell screen readers the new answer once typing pauses, not the whole result on every key. */
  const announce = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const main = result.querySelector('.headline') as HTMLElement;
      spoken.textContent = result.hidden ? problem.textContent
        : `${main.querySelector('dt')!.textContent}: ${main.querySelector('dd')!.textContent}`;
    }, 600);
  };

  const update = () => {
    const raw = readForm(form, tool);
    const run = runTool(tool, raw);
    for (const [id, field] of Object.entries(tool.inputs)) {
      const box = form.querySelector(`[data-field="${id}"]`) as HTMLElement;
      const message = run.ok ? undefined : run.fields[id];
      const slot = box.querySelector('.error') as HTMLElement;
      box.hidden = !isShown(field, raw);
      slot.textContent = message ?? '';
      slot.hidden = !message;
      controls(form, id).forEach((el) => el.setAttribute('aria-invalid', String(Boolean(message))));
    }
    problem.hidden = run.ok;
    result.hidden = !run.ok;
    if (run.ok) {
      problem.textContent = '';
      const open = [...result.querySelectorAll('details')].map((d) => d.open);
      const before = result.querySelector('.headline dd')?.textContent;
      drawn = room();
      result.innerHTML = renderOutput(run.output, drawn);
      // Only the first chart draws itself in. Doing it on every key would be tiring.
      result.classList.toggle('first', before === undefined);
      if (before) rollDigits(result.querySelector('.headline dd') as HTMLElement, before);
      result.querySelectorAll('details').forEach((d, i) => { d.open = open[i] ?? false; });
    } else problem.textContent = run.message;
  };

  const show = (raw?: Raw) => writeForm(form, tool, { ...defaults(tool), ...raw });
  show(readFragment(tool, location.hash));
  hover(result);
  form.addEventListener('input', () => {
    update();
    announce();
  });
  form.addEventListener('submit', (ev) => ev.preventDefault());
  (root.querySelector('[data-action="reset"]') as HTMLElement).addEventListener('click', () => {
    show();
    update();
    announce();
  });
  root.querySelector('[data-action="share"]')?.addEventListener('click', async () => {
    history.replaceState(null, '', `#${shareFragment(tool, readForm(form, tool))}`);
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Link copied';
    } catch {
      status.textContent = 'Copy the address from your browser to share this result';
    }
  });
  // Phones fire resize when the address bar slides away. Only a new width needs a new chart.
  window.addEventListener('resize', () => { if (room() !== drawn) update(); });
  // A shared link opened in a tab that already shows this tool changes the fragment without a reload.
  window.addEventListener('hashchange', () => {
    const raw = readFragment(tool, location.hash);
    if (!raw) return;
    show(raw);
    update();
    announce();
  });
  update();
  root.dataset.ready = 'true';
}
