// scripts/serve-demos.mjs — static server for the built UI-Kit demos.
//
// Serves `demos/` on http://localhost:4320 (override with `--port <n>`), with
// a small index page linking every demo. The demos are fully client-side:
// their mock REST API runs in the page through `@zenith/mock`, so no backend
// process is required. Run `npm run demos:build` first.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { join, resolve, extname, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const demosDir = join(root, 'demos');

const args = process.argv.slice(2);
const portArgIdx = args.indexOf('--port');
const port = Number(portArgIdx >= 0 ? args[portArgIdx + 1] : process.env.PORT || 4320);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
};

function listDemos() {
  return readdirSync(demosDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'shared')
    .map((entry) => entry.name)
    .filter((name) => existsSync(join(demosDir, name, 'index.html')))
    .sort();
}

function renderIndex() {
  const links = listDemos()
    .map((name) => {
      const html = readFileSync(join(demosDir, name, 'index.html'), 'utf8');
      const title = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? name;
      return `<li><a href="/${name}/">${title} <span dir="ltr">(${name})</span></a></li>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>پروژه‌های نمونه Zenith UI Kit</title>
<style>
  body { font-family: Vazirmatn, Tahoma, sans-serif; background: #09090b; color: #e4e4e7; margin: 0; padding: 3rem 1.25rem; }
  main { max-width: 720px; margin: 0 auto; }
  h1 { font-size: 1.35rem; margin-bottom: 0.4rem; }
  p { color: #a1a1aa; font-size: 0.85rem; line-height: 1.8; }
  ul { list-style: none; padding: 0; margin-top: 1.5rem; display: grid; gap: 0.75rem; }
  a { display: block; background: #121214; border: 1px solid #27272a; color: #c7d2fe; text-decoration: none; border-radius: 0.75rem; padding: 1rem 1.1rem; font-size: 0.9rem; }
  a:hover { border-color: #6366f1; }
  span { color: #71717a; font-size: 0.75rem; }
</style>
</head>
<body>
<main>
  <h1>پروژه‌های نمونه Zenith UI Kit</h1>
  <p>هر پروژه یک اپلیکیشن مستقل و کامل با API شبیه‌سازی‌شده (<span dir="ltr">@zenith/mock</span>) و کامپوننت‌های Zenith است. برای ساخت مجدد: <span dir="ltr">npm run demos:build</span></p>
  <ul>
    ${links}
  </ul>
</main>
</body>
</html>`;
}

const server = createServer((req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://localhost:${port}`);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/' || pathname === '/index.html') {
      res.writeHead(200, { 'content-type': MIME['.html'] });
      res.end(renderIndex());
      return;
    }

    if (pathname.includes('..') || pathname.includes('\0')) {
      res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Bad request');
      return;
    }

    let filePath = resolve(demosDir, '.' + pathname);
    if (filePath !== demosDir && !filePath.startsWith(demosDir + sep)) {
      res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(302, { location: pathname + '/' });
        res.end();
        return;
      }
      filePath = join(filePath, 'index.html');
    }

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const type = MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
    res.end(readFileSync(filePath));
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(`Server error: ${err instanceof Error ? err.message : String(err)}`);
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`[demos] serving ${demosDir}`);
  console.log(`[demos] http://localhost:${port}/`);
});
