#!/usr/bin/env node
// Playwright all-route smoke crawler for the Zenith UI Kit docs portal (T5.2).
//
// - Reads every active route dynamically from src/app/app.routes.ts.
// - Connects to a running server via --base-url, or starts the built SSR server
//   (dist/app/server/server.mjs) on --port (default 4317).
// - Visits every route in Desktop (1280x800) and Mobile (375x812) x Light & Dark.
// - Asserts: zero console.error, zero pageerror, zero unhandled rejection,
//   zero Angular hydration warnings, zero horizontal overflow, non-empty content.
// - Writes audit-reports/uikit-smoke.{json,md} and exits non-zero on any failure.
//
// Usage: node scripts/smoke-crawl.mjs [--base-url http://localhost:4000] [--port 4317]
//          [--concurrency 4] [--route substring] [--theme dark|light] [--viewport desktop|mobile]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { parseRoutes } from './lib/audit-core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROUTES_FILE = path.join(ROOT, 'src', 'app', 'app.routes.ts');
const OUT_DIR = path.join(ROOT, 'audit-reports');

function readArg(name, fallback) {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx >= 0 && process.argv[idx + 1] && !process.argv[idx + 1].startsWith('--')) return process.argv[idx + 1];
  return fallback;
}

export function loadRoutes() {
  const src = fs.readFileSync(ROUTES_FILE, 'utf8');
  return parseRoutes(src).filter((r) => r.importPath);
}

export const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800, isMobile: false },
  { name: 'mobile', width: 375, height: 812, isMobile: true },
];
export const THEMES = ['light', 'dark'];

const routes = loadRoutes();
const routeFilter = readArg('route', '');
const themeFilter = readArg('theme', '');
const viewportFilter = readArg('viewport', '');
const concurrency = Number(readArg('concurrency', '4'));
const preferredPort = Number(readArg('port', '4317'));
const externalBaseUrl = readArg('base-url', '');

const filteredRoutes = routeFilter ? routes.filter((r) => r.path.includes(routeFilter)) : routes;
const themes = themeFilter ? THEMES.filter((t) => t === themeFilter) : THEMES;
const viewports = viewportFilter ? VIEWPORTS.filter((v) => v.name === viewportFilter) : VIEWPORTS;

let serverProcess = null;
async function waitForServer(url, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return true;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

async function ensureServer() {
  if (externalBaseUrl) return externalBaseUrl.replace(/\/$/, '');
  const serverEntry = path.join(ROOT, 'dist', 'app', 'server', 'server.mjs');
  if (!fs.existsSync(serverEntry)) {
    throw new Error(`Built SSR server not found at ${serverEntry}. Run "npm run build" first or pass --base-url.`);
  }
  // Use "localhost" (not 127.0.0.1): Angular SSR's allowedHosts rejects raw IP hosts
  // and would fall back to client-side rendering, bypassing hydration checks.
  const baseUrl = `http://localhost:${preferredPort}`;
  serverProcess = spawn(process.execPath, [serverEntry], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(preferredPort) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  serverProcess.stderr.on('data', (d) => process.stderr.write(`[ssr] ${d}`));
  const ok = await waitForServer(baseUrl);
  if (!ok) {
    serverProcess.kill();
    serverProcess = null;
    throw new Error('SSR server did not become ready in time.');
  }
  return baseUrl;
}

const HYDRATION_PATTERN = /NG0500|NG0505|NG0506|NG0507|NG0510|hydration|Hydration|mismatch/i;

// 1x1 transparent PNG served for stub images.
const STUB_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

/**
 * Stub third-party network requests (demo images, CDN scripts, sample media)
 * so the smoke crawl tests the docs portal itself and is independent of the
 * internet. Without this, external images hang page "load" and log network
 * errors that are not caused by the application.
 */
async function stubExternalRequests(context, baseUrl) {
  const origin = new URL(baseUrl).origin;
  await context.route('**/*', (route) => {
    const request = route.request();
    const url = request.url();
    if (!/^https?:/i.test(url) || url.startsWith(origin)) return route.continue();
    const type = request.resourceType();
    if (type === 'image') {
      return route.fulfill({ status: 200, contentType: 'image/png', body: STUB_PNG });
    }
    if (type === 'media') {
      return route.fulfill({ status: 200, contentType: 'application/octet-stream', body: Buffer.alloc(0) });
    }
    if (type === 'script') {
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
    }
    if (type === 'stylesheet') {
      return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    }
    if (type === 'font') {
      return route.fulfill({ status: 200, contentType: 'font/woff2', body: Buffer.alloc(0) });
    }
    return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
  });
}

async function crawlOne(browser, baseUrl, routePath, viewport, theme) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.isMobile,
    hasTouch: viewport.isMobile,
    deviceScaleFactor: 1,
  });
  await stubExternalRequests(context, baseUrl);
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const hydrationWarnings = [];
  const rejectionErrors = [];

  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error') {
      if (HYDRATION_PATTERN.test(text)) hydrationWarnings.push(text.slice(0, 300));
      else consoleErrors.push(text.slice(0, 300));
    } else if (HYDRATION_PATTERN.test(text)) {
      hydrationWarnings.push(text.slice(0, 300));
    }
  });
  page.on('pageerror', (err) => pageErrors.push(String(err && err.message ? err.message : err).slice(0, 300)));

  await page.addInitScript((t) => {
    window.__smokeRejections = [];
    window.addEventListener('unhandledrejection', (e) => {
      window.__smokeRejections.push(String((e.reason && e.reason.message) || e.reason).slice(0, 300));
    });
    try {
      localStorage.setItem('zen-theme', t);
    } catch {
      // ignore storage restrictions
    }
  }, theme);

  const result = {
    route: routePath,
    viewport: viewport.name,
    theme,
    ok: true,
    status: null,
    contentLength: 0,
    overflowPx: 0,
    consoleErrors,
    pageErrors,
    hydrationWarnings,
    rejectionErrors,
    error: null,
  };

  try {
    const response = await page.goto(`${baseUrl}/${routePath}`, { waitUntil: 'load', timeout: 45000 });
    result.status = response ? response.status() : null;
    // Let hydration settle and theme effect run.
    await page.waitForTimeout(350);
    await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 20, null, { timeout: 8000 }).catch(() => {});

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const bodyText = (document.body?.innerText || '').trim();
      const themeAttr = document.querySelector('zen-app')?.getAttribute('theme') || '';
      const htmlDark = document.documentElement.classList.contains('dark');
      return {
        contentLength: bodyText.length,
        overflowPx: Math.max(0, doc.scrollWidth - doc.clientWidth),
        themeAttr,
        htmlDark,
        rejections: (window.__smokeRejections || []).slice(0, 5),
      };
    });
    result.contentLength = metrics.contentLength;
    result.overflowPx = metrics.overflowPx;
    result.themeApplied = metrics.themeAttr || (metrics.htmlDark ? 'dark' : 'light');
    result.rejectionErrors = metrics.rejections;

    if (result.status !== 200) result.error = `HTTP ${result.status}`;
    else if (result.contentLength <= 20) result.error = 'empty content';
    else if (result.overflowPx > 1) result.error = `horizontal overflow ${result.overflowPx}px`;
    else if (consoleErrors.length) result.error = `console.error: ${consoleErrors[0]}`;
    else if (pageErrors.length) result.error = `pageerror: ${pageErrors[0]}`;
    else if (hydrationWarnings.length) result.error = `hydration: ${hydrationWarnings[0]}`;
    else if (result.rejectionErrors.length) result.error = `unhandledrejection: ${result.rejectionErrors[0]}`;
    result.ok = !result.error;
  } catch (err) {
    result.error = String(err && err.message ? err.message : err).slice(0, 400);
    result.ok = false;
  } finally {
    await context.close();
  }
  return result;
}

async function runPool(items, workerCount, worker) {
  let next = 0;
  const output = new Array(items.length);
  const runners = Array.from({ length: Math.min(workerCount, items.length) }, async () => {
    while (true) {
      const idx = next++;
      if (idx >= items.length) return;
      output[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return output;
}

async function main() {
  if (filteredRoutes.length === 0) {
    console.error('No routes matched.');
    process.exit(2);
  }
  const baseUrl = await ensureServer();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (err) {
    // Fall back to an installed Chrome channel if bundled Chromium is unavailable.
    try {
      browser = await chromium.launch({ headless: true, channel: 'chrome' });
    } catch {
      throw err;
    }
  }

  const jobs = [];
  for (const route of filteredRoutes) {
    for (const viewport of viewports) {
      for (const theme of themes) {
        jobs.push({ route: route.path, viewport, theme });
      }
    }
  }

  let done = 0;
  const total = jobs.length;
  const results = await runPool(jobs, Math.max(1, concurrency), async (job) => {
    const res = await crawlOne(browser, baseUrl, job.route, job.viewport, job.theme);
    done += 1;
    if (done % 50 === 0 || done === total) console.log(`[smoke] ${done}/${total} (${res.ok ? 'ok' : 'FAIL ' + res.error})`);
    return res;
  });

  await browser.close();

  const failures = results.filter((r) => !r.ok);
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    routes: filteredRoutes.length,
    viewports: viewports.map((v) => `${v.name}:${v.width}x${v.height}`),
    themes,
    totalChecks: results.length,
    passed: results.length - failures.length,
    failed: failures.length,
    routesFailed: [...new Set(failures.map((f) => f.route))],
    failures,
    results: results.map((r) => ({
      route: r.route,
      viewport: r.viewport,
      theme: r.theme,
      ok: r.ok,
      status: r.status,
      contentLength: r.contentLength,
      overflowPx: r.overflowPx,
      error: r.error,
    })),
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'uikit-smoke.json'), JSON.stringify(report, null, 2));
  const md = [
    '# Zenith UI Kit Playwright Smoke Crawl Report',
    '',
    `Generated: ${report.generatedAt}`,
    `Base URL: ${report.baseUrl}`,
    '',
    '## Summary',
    '',
    '| Metric | Value |',
    '| :--- | ---: |',
    `| Routes | ${report.routes} |`,
    `| Viewports | ${report.viewports.join(', ')} |`,
    `| Themes | ${report.themes.join(', ')} |`,
    `| Total checks | ${report.totalChecks} |`,
    `| Passed | ${report.passed} |`,
    `| Failed | ${report.failed} |`,
    `| Failed routes | ${report.routesFailed.length} |`,
    '',
    '## Failures',
    '',
    failures.length
      ? ['| Route | Viewport | Theme | Error |', '| :--- | :--- | :--- | :--- |', ...failures.map((f) => `| \`${f.route}\` | ${f.viewport} | ${f.theme} | ${String(f.error).replace(/\|/g, '/')} |`)].join('\n')
      : '_None_',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT_DIR, 'uikit-smoke.md'), md);

  console.log(JSON.stringify({ routes: report.routes, totalChecks: report.totalChecks, passed: report.passed, failed: report.failed }, null, 2));
  if (failures.length) {
    for (const f of failures.slice(0, 30)) console.log(`FAIL ${f.route} [${f.viewport}/${f.theme}]: ${f.error}`);
  }
  return failures.length ? 1 : 0;
}

main()
  .then((code) => {
    if (serverProcess) serverProcess.kill();
    process.exit(code);
  })
  .catch((err) => {
    console.error(err);
    if (serverProcess) serverProcess.kill();
    process.exit(1);
  });
