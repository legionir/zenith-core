// packages/ssg/test/ssg.test.ts
// #163 — @zenith/ssg: لایهٔ L4 تولید سایت استاتیک (prerender + crawl + نوشتن امن خروجی).
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DEFAULTS,
  defineStaticRoutes,
  generateRobotsTxt,
  generateSitemapXml,
  prerender,
  writePrerenderOutput,
  type PrerenderArtifacts,
  type SsgOptions,
} from '../src';

const TEMPLATE =
  '<!doctype html><html><head><title>SSG</title></head><body><main id="app"></main></body></html>';

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** هر مسیر یک صفحهٔ ساده با لینک‌های داده‌شده برمی‌گرداند. */
function pagesRenderer(links: Record<string, string[]> = {}) {
  return async (_route: unknown, url: string) => {
    const hrefs = (links[url] ?? []).map((href) => `<a href="${href}">x</a>`).join('');
    return `<html><body><h1>PAGE:${url}</h1>${hrefs}</body></html>`;
  };
}

describe('@zenith/ssg — prerender facade (#163)', () => {
  it('بدون crawl همان قرارداد @zenith/ssr را اجرا می‌کند (فایل‌ها + sitemap/robots)', async () => {
    const result = await prerender({
      routes: defineStaticRoutes(['/', { path: '/about' }]),
      template: TEMPLATE,
      renderPage: pagesRenderer(),
      sitemap: { hostname: 'https://example.com' },
      robots: true,
    });

    expect([...result.files.keys()].sort()).toEqual([
      'about.html',
      'index.html',
      'robots.txt',
      'sitemap.xml',
    ]);
    expect(result.report.failed).toEqual([]);
    expect(result.files.get('index.html')).toContain('PAGE:/');
  });

  it('crawl لینک‌های داخلی را کشف می‌کند و در گذر نهایی sitemap را کامل می‌کند', async () => {
    const renderPage = pagesRenderer({
      '/': ['/about', '/blog/first', 'https://external.example/x', '/assets/app.css', '#top'],
      '/about': ['/contact'],
      '/blog/first': ['/blog/second'],
      '/contact': [],
      '/blog/second': ['/'],
    });

    const result = await prerender({
      routes: ['/'],
      template: TEMPLATE,
      renderPage,
      crawl: true,
      sitemap: { hostname: 'https://example.com' },
    });

    const files = [...result.files.keys()].sort();
    expect(files).toEqual([
      'about.html',
      'blog/first.html',
      'blog/second.html',
      'contact.html',
      'index.html',
      'sitemap.xml',
    ]);
    const xml = result.files.get('sitemap.xml') ?? '';
    expect(xml).toContain('<loc>https://example.com/contact</loc>');
    expect(xml).toContain('<loc>https://example.com/blog/second</loc>');
    // لینک خارجی، asset و fragment هرگز مسیر نمی‌شوند
    expect(xml).not.toContain('external.example');
    expect(xml).not.toContain('app.css');
  });

  it('crawl با maxRoutes متوقف می‌شود (گراف بی‌پایان)', async () => {
    const renderPage = async (_route: unknown, url: string) => {
      const n = Number(url.replace('/', '')) || 0;
      return `<html><body><a href="/${n + 1}">next</a></body></html>`;
    };

    const result = await prerender({
      routes: ['/0'],
      template: TEMPLATE,
      renderPage,
      crawl: true,
      maxRoutes: 4,
    });

    expect(result.report.rendered).toBeLessThanOrEqual(4);
    expect(result.files.size).toBeLessThanOrEqual(4);
  });

  it('crawl با failOnError مسیر شکسته را ZEN-1821 می‌کند', async () => {
    const renderPage = async (_route: unknown, url: string) => {
      if (url === '/broken') throw new Error('boom');
      return `<html><body><a href="/broken">x</a></body></html>`;
    };
    await expect(
      prerender({ routes: ['/'], template: TEMPLATE, renderPage, crawl: true }),
    ).rejects.toMatchObject({ code: 'ZEN-1821' });
  });
});

describe('@zenith/ssg — writePrerenderOutput و پیش‌فرض‌ها', () => {
  const artifacts = (files: Record<string, string>): PrerenderArtifacts => ({
    files: new Map(Object.entries(files)),
    report: { rendered: Object.keys(files).length, failed: [], durationMs: 1, routes: [] },
  });

  it('فایل‌ها را با ساخت پوشه‌های تودرتو می‌نویسد', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'zenith-ssg-'));
    dirs.push(outDir);

    const written = await writePrerenderOutput(
      artifacts({ 'index.html': '<h1>home</h1>', 'blog/a.html': '<h1>a</h1>' }),
      outDir,
    );

    expect(written.sort()).toEqual(['blog/a.html', 'index.html']);
    expect(readFileSync(join(outDir, 'blog/a.html'), 'utf8')).toBe('<h1>a</h1>');
    expect(existsSync(join(outDir, 'index.html'))).toBe(true);
  });

  it('مسیر خارج از outDir را رد می‌کند (ZEN-1821) و چیزی نمی‌نویسد', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'zenith-ssg-'));
    dirs.push(outDir);

    await expect(
      writePrerenderOutput(artifacts({ '../escape.html': 'nope' }), outDir),
    ).rejects.toMatchObject({ code: 'ZEN-1821' });
    expect(existsSync(join(outDir, '..', 'escape.html'))).toBe(false);
  });

  it('DEFAULTS منجمد است و گزینه‌های SsgOptions را پوشش می‌دهد', () => {
    expect(Object.isFrozen(DEFAULTS)).toBe(true);
    expect(DEFAULTS).toEqual({ crawl: false, maxRoutes: 200, maxCrawlPasses: 5 });
    const options: SsgOptions = { routes: ['/'], template: TEMPLATE };
    expect(options.crawl).toBeUndefined();
  });

  it('generatorهای sitemap/robots از facade در دسترس‌اند', () => {
    expect(generateRobotsTxt(true)).toContain('User-agent: *');
    expect(generateSitemapXml(['https://example.com/'])).toContain(
      '<loc>https://example.com/</loc>',
    );
  });
});
