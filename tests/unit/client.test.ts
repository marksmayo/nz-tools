// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mountSearch, search, type Entry } from '../../src/client/search';
import { mountTool, readForm, shareFragment, writeForm } from '../../src/client/tool';
import { renderFields } from '../../src/lib/form';
import { defineTool, type Tool } from '../../src/lib/types';

const tool = defineTool({
  slug: 'x', category: 'y', title: 'X', summary: 's', keywords: [], how: [],
  inputs: {
    n: { type: 'number', label: 'N', default: 2, max: 100 },
    s: { type: 'select', label: 'S', options: { a: 'A', b: 'B' }, default: 'a' },
    extra: { type: 'text', label: 'E', default: 'hi', showIf: { field: 's', in: ['b'] } },
    m: { type: 'multi', label: 'M', options: { x: 'X', y: 'Y' }, default: ['x'] },
    c: { type: 'checkbox', label: 'C', default: false },
  },
  run: (v) => ({
    results: [{ label: 'Double', value: String(v.n * 2) }, { label: 'Rest', value: `${v.m.join('+')}/${v.c}` }],
    charts: [{ type: 'bar', title: 'C', labels: ['a', 'b'], series: [{ name: 'S', values: [v.n, 1] }] }],
  }),
}) as unknown as Tool;

const page = (share = true) => {
  document.body.innerHTML = `<div id="tool"><form>${renderFields(tool.inputs)}${share ? '<button type="button" data-action="share"></button>' : ''}<button type="button" data-action="reset"></button><span class="copied"></span></form><p class="problem"></p><div class="result"></div></div>`;
  const root = document.getElementById('tool')!;
  mountTool(root, tool);
  return root;
};
const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const type = (sel: string, value: string) => {
  $<HTMLInputElement>(sel).value = value;
  $(sel).dispatchEvent(new Event('input', { bubbles: true }));
};
const tick = () => new Promise((r) => setTimeout(r));

describe('tool page', () => {
  beforeEach(() => history.replaceState(null, '', '/y/x/'));

  it('shows a result straight away and updates as you type', () => {
    const root = page();
    expect(root.dataset.ready).toBe('true');
    expect($('.headline dd').textContent).toBe('4');
    type('#f-n', '5');
    expect($('.headline dd').textContent).toBe('10');
    expect(location.hash).toBe('');
  });
  it('flags bad input, hides the old answer, and recovers', () => {
    page();
    type('#f-n', '500');
    expect($('.result').hidden).toBe(true);
    expect($('.problem').textContent).toBe('Check the highlighted fields.');
    expect($('#e-n').textContent).toBe('Must be 100 or less');
    expect($('#f-n').getAttribute('aria-invalid')).toBe('true');
    type('#f-n', '1');
    expect($('.result').hidden).toBe(false);
    expect($('#e-n').hidden).toBe(true);
  });
  it('shows conditional fields only when needed', () => {
    page();
    expect($('[data-field="extra"]').hidden).toBe(true);
    type('#f-s', 'b');
    expect($('[data-field="extra"]').hidden).toBe(false);
  });
  it('opens a shared link and resets', () => {
    history.replaceState(null, '', '/y/x/#n=7&c=true&m=x%2Cy');
    page();
    expect($('.headline dd').textContent).toBe('14');
    expect($('.results dd').textContent).toBe('x+y/true');
    $('[data-action="reset"]').click();
    expect($('.headline dd').textContent).toBe('4');
    expect($('.results dd').textContent).toBe('x/false');
  });
  it('copies a link holding only changed values, or says how to when blocked', async () => {
    page();
    type('#f-n', '9');
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    $('[data-action="share"]').click();
    await tick();
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\/y\/x\/#n=9$/));
    expect($('.copied').textContent).toBe('Link copied');
    writeText.mockRejectedValue(new Error('denied'));
    $('[data-action="share"]').click();
    await tick();
    expect($('.copied').textContent).toContain('Copy the address');
  });
  it('works without a share button and does not submit', () => {
    page(false);
    const ev = new Event('submit', { cancelable: true });
    $('form').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });
  it('shows chart values on hover', () => {
    page();
    const move = (el: Element) => el.dispatchEvent(new Event('pointermove', { bubbles: true }));
    move($('.hit'));
    expect($('.tip').hidden).toBe(false);
    expect($('.tip').textContent).toBe('a\nS: 2');
    move($('.headline'));
    expect($('.tip').hidden).toBe(true);
    move($('.hit'));
    $('.result').dispatchEvent(new Event('pointerleave'));
    expect($('.tip').hidden).toBe(true);
  });
  it('reads back what it writes', () => {
    page();
    const form = $<HTMLFormElement>('form');
    writeForm(form, tool, { n: '3', c: 'true', m: 'y' });
    expect(readForm(form, tool)).toEqual({ n: '3', s: 'a', extra: 'hi', m: 'y', c: 'true' });
    expect(shareFragment(tool, readForm(form, tool))).toBe('n=3&m=y&c=true');
  });
});

const entries: Entry[] = [
  { title: 'Mortgage repayment', summary: 'Pay', url: '/a/', category: 'Mortgages', keywords: 'home loan' },
  { title: 'Refix', summary: 'Compare', url: '/b/', category: 'Mortgages', keywords: 'mortgage rates' },
  { title: 'Hāngī planner', summary: 'Feed a crowd', url: '#c', category: 'Food', keywords: 'hangi' },
  { title: 'Mortgage-free date', summary: 'When', url: '/d/', category: 'Mortgages', keywords: '' },
];
describe('search', () => {
  it('ranks titles first and ignores macrons', () => {
    expect(search(entries, 'mortgage').map((e) => e.url)).toEqual(['/a/', '/d/', '/b/']);
    expect(search(entries, 'HANGI')[0].title).toBe('Hāngī planner');
    expect(search(entries, 'crowd food')).toHaveLength(1);
    expect(search(entries, 'mortgage zebra')).toEqual([]);
    expect(search(entries, '  ')).toEqual([]);
  });
  it('drives the search box', async () => {
    document.body.innerHTML = '<div id="s"><form><input></form><p role="status"></p><ul></ul></div>';
    const load = vi.fn().mockResolvedValue(entries);
    mountSearch(document.getElementById('s')!, load);
    const status = () => $('[role="status"]').textContent;
    type('input', 'hangi');
    await tick();
    expect(status()).toBe('1 tool found');
    $('input').dispatchEvent(new Event('focus'));
    expect(load).toHaveBeenCalledTimes(1);
    $('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await tick();
    expect(location.hash).toBe('#c');
    type('input', 'mortgage');
    type('input', 'refix mortgage');
    await tick();
    expect($('ul').textContent).toBe('RefixMortgages');
    type('input', 'mortgage');
    await tick();
    expect(status()).toBe('3 tools found');
    type('input', 'zebra');
    await tick();
    expect(status()).toContain('No tools match "zebra"');
    $('form').dispatchEvent(new Event('submit', { cancelable: true }));
    type('input', '');
    await tick();
    expect(status()).toBe('');
  });
  it('loads on focus and copes without a form', async () => {
    document.body.innerHTML = '<div id="s"><input><p role="status"></p><ul></ul></div>';
    const load = vi.fn().mockResolvedValue(entries);
    mountSearch(document.getElementById('s')!, load);
    $('input').dispatchEvent(new Event('focus'));
    expect(load).toHaveBeenCalledTimes(1);
  });
});
