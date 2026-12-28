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
 * so pay and personal details do not end up in server logs.
 */
export function shareFragment(tool: Tool, raw: Raw): string {
  const base = defaults(tool);
  return new URLSearchParams(Object.entries(raw).filter(([k, v]) => v !== base[k])).toString();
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

/** Bring a server-rendered tool page to life. */
export function mountTool(root: HTMLElement, tool: Tool) {
  const form = root.querySelector('form') as HTMLFormElement;
  const result = root.querySelector('.result') as HTMLElement;
  const problem = root.querySelector('.problem') as HTMLElement;
  const status = root.querySelector('.copied') as HTMLElement;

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
      result.innerHTML = renderOutput(run.output, Math.max(280, Math.min(result.clientWidth || 640, 760)));
    } else problem.textContent = run.message;
  };

  writeForm(form, tool, { ...defaults(tool), ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) });
  hover(result);
  form.addEventListener('input', update);
  form.addEventListener('submit', (ev) => ev.preventDefault());
  (root.querySelector('[data-action="reset"]') as HTMLElement).addEventListener('click', () => {
    writeForm(form, tool, defaults(tool));
    update();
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
  window.addEventListener('resize', update);
  update();
  root.dataset.ready = 'true';
}
