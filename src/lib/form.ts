import { escapeHtml as e } from './format';
import { defaultRaw, type Raw } from './run';
import type { Field, Fields } from './types';

function control(id: string, f: Field, raw: string): string {
  const attrs = `id="f-${id}" name="${id}" aria-describedby="${f.help ? `h-${id} ` : ''}e-${id}"`;
  switch (f.type) {
    case 'number':
      return `<span class="affix">${f.prefix ? `<span>${e(f.prefix)}</span>` : ''}<input ${attrs} type="text" inputmode="${(f.min ?? 0) < 0 ? 'text' : 'decimal'}" autocomplete="off" enterkeyhint="done" value="${e(raw)}">${f.suffix ? `<span>${e(f.suffix)}</span>` : ''}</span>`;
    case 'select':
      return `<select ${attrs}>${Object.entries(f.options).map(([k, l]) => `<option value="${e(k)}"${k === raw ? ' selected' : ''}>${e(l)}</option>`).join('')}</select>`;
    case 'textarea':
      return `<textarea ${attrs} rows="6">${e(raw)}</textarea>`;
    case 'text':
      return `<input ${attrs} type="${f.masked ? 'password' : 'text'}" autocomplete="off" enterkeyhint="done" value="${e(raw)}">`;
    case 'date': case 'time':
      return `<input ${attrs} type="${f.type}" autocomplete="off" value="${e(raw)}">`;
    case 'checkbox':
      return `<input ${attrs} type="checkbox"${raw === 'true' ? ' checked' : ''}>`;
    case 'multi':
      return Object.entries(f.options).map(([k, l]) =>
        `<label class="check"><input type="checkbox" name="${id}" value="${e(k)}"${raw.split(',').includes(k) ? ' checked' : ''}> ${e(l)}</label>`).join('');
  }
}
/** Form controls for a tool, filled from raw values or defaults. */
export function renderFields(inputs: Fields, raw: Raw = {}): string {
  return Object.entries(inputs).map(([id, f]) => {
    const value = raw[id] ?? defaultRaw(f);
    const help = f.help ? `<p class="help" id="h-${id}">${e(f.help)}</p>` : '';
    const error = `<p class="error" id="e-${id}" hidden></p>`;
    const open = `class="field ${f.type}" data-field="${id}"`;
    if (f.type === 'multi') {
      return `<fieldset ${open} aria-describedby="${f.help ? `h-${id} ` : ''}e-${id}"><legend>${e(f.label)}</legend>${help}${control(id, f, value)}${error}</fieldset>`;
    }
    const label = `<label for="f-${id}">${e(f.label)}</label>`;
    return f.type === 'checkbox'
      ? `<div ${open}><div class="check">${control(id, f, value)}${label}</div>${help}${error}</div>`
      : `<div ${open}>${label}${help}${control(id, f, value)}${error}</div>`;
  }).join('');
}
