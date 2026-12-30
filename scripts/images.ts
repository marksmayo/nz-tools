/** Draw the share image for each topic, and the icons, from the built site. Run with `npm run images`. */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { CATEGORIES } from '../src/data/categories.ts';

const server = spawn('node', ['tests/serve.mjs', '4388']);
await new Promise((ready) => server.stdout.once('data', ready));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
mkdirSync('public/share', { recursive: true });
const logo = `<svg viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="3" transform="rotate(45 20 20)" fill="#ffcb05" stroke="#161714" stroke-width="2.2"/><path d="M15 26V14l10 12V14" fill="none" stroke="#161714" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
for (const { id, name } of CATEGORIES) {
  await page.goto(`http://localhost:4388/${id}/`);
  await page.evaluate(({ logo, name }) => {
    const icon = document.querySelector('.topic .icon')!.outerHTML;
    document.body.innerHTML = `<div id="s"><div id="in"><h1></h1><p>Free New Zealand calculators</p><div id="i">${icon}</div><div id="b">${logo}<span>NZ Tools</span></div></div></div>`;
    document.querySelector('#s h1')!.textContent = name;
    const css = (sel: string, text: string) => { (document.querySelector(sel) as HTMLElement).style.cssText = text; };
    css('#s', 'width:1200px;height:630px;padding:26px;background:var(--sign);color:var(--sign-ink)');
    css('#in', 'position:relative;height:100%;border:6px solid;border-radius:20px;padding:56px 60px');
    css('#s h1', `font-size:${name.length > 16 ? 96 : 124}px;font-weight:900;letter-spacing:-.025em;line-height:1;margin:0;max-width:740px;color:inherit`);
    css('#s p', 'font-size:38px;font-weight:600;margin:26px 0 0;color:inherit');
    css('#i', 'position:absolute;right:56px;top:56px');
    css('#i .icon', 'width:230px;height:230px;display:block;position:static;color:inherit');
    css('#i .icon svg', 'width:230px;height:230px');
    css('#b', 'position:absolute;left:52px;bottom:44px;display:flex;align-items:center;gap:18px;font-size:44px;font-weight:800');
    css('#b svg', 'width:92px;height:92px');
  }, { logo, name });
  await page.screenshot({ path: `public/share/${id}.png` });
}
const icon = async (size: number, padding: number, back: string) => {
  await page.setViewportSize({ width: size, height: size });
  await page.evaluate(({ logo, size, padding, back }) => {
    document.body.innerHTML = logo;
    document.documentElement.style.background = back;
    document.body.style.cssText = `background:${back};margin:0;padding:${padding}px;min-height:0;overflow:hidden`;
    (document.body.firstChild as SVGElement).style.cssText = `width:${size - 2 * padding}px;height:${size - 2 * padding}px;display:block`;
  }, { logo, size, padding, back });
  return page.screenshot({ omitBackground: back === 'transparent' });
};
writeFileSync('public/icon-192.png', await icon(192, 0, '#fff'));
writeFileSync('public/icon-512.png', await icon(512, 0, '#fff'));
// An .ico file is a 22 byte header in front of a PNG.
const png = await icon(48, 0, 'transparent');
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 48; head[7] = 48;
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
writeFileSync('public/favicon.ico', Buffer.concat([head, png]));
await browser.close();
server.kill();
