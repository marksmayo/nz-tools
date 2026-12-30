/** Serve dist/ the way Vercel does, with the headers and trailing slashes from vercel.json, so tests meet the real security policy. */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const port = Number(process.argv[2] ?? 4321);
const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};
createServer((req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost');
  for (const rule of headers) if (new RegExp(`^${rule.source}$`).test(pathname)) for (const h of rule.headers) res.setHeader(h.key, h.value);
  if (!pathname.endsWith('/') && !extname(pathname)) return res.writeHead(308, { Location: `${pathname}/${search}` }).end();
  let file = join('dist', normalize(decodeURIComponent(pathname)), pathname.endsWith('/') ? 'index.html' : '');
  const found = existsSync(file) && statSync(file).isFile();
  if (!found) file = 'dist/404.html';
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const zip = /text|json|xml/.test(type);
  res.writeHead(found ? 200 : 404, { 'Content-Type': type, ...(zip && { 'Content-Encoding': 'gzip' }) });
  const body = createReadStream(file);
  (zip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}`));
