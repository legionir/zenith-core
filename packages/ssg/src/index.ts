// packages/ssg/src/index.ts
//
// #163 — @zenith/ssg (L4): لایهٔ تولید سایت استاتیک.
//
// هستهٔ رندر fs-free در `@zenith/ssr` است (`prerender`, `defineStaticRoutes`,
// `generateSitemapXml`, `generateRobotsTxt`). این پکیج سه چیز اضافه می‌کند:
//   ۱. کشف مسیر با crawl روی لینک‌های داخلی صفحه‌های رندرشده (`crawl: true`)،
//   ۲. نوشتن امن خروجی روی دیسک با محافظت از خروج از `outDir`،
//   ۳. همان قرارداد گزینه‌ها با `DEFAULTS` منجمد (docs/API-CONVENTIONS.md §3).
//
// خطاها: ZEN-1821 (رندر/نوشتن مسیر شکست)، ZEN-1822 (دادهٔ build در دسترس نیست).

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { ZenithError } from '@zenith/errors';
import { prerender as prerenderStatic, type PrerenderArtifacts } from '@zenith/ssr';
import type { PrerenderOptions } from '@zenith/ssr';

/** @public */
export { defineStaticRoutes, generateSitemapXml, generateRobotsTxt } from '@zenith/ssr';

/** @public */
export type {
  StaticRouteDef,
  RouterLikeRoute,
  PrerenderOptions,
  PrerenderArtifacts,
  PrerenderReport,
} from '@zenith/ssr';

/**
 * #163: پیش‌فرض‌های منجمد پکیج — منبع یکتا برای مقادیر پیش‌فرض `SsgOptions`.
 *
 * @default { crawl: false, maxRoutes: 200, maxCrawlPasses: 5 }
 * @since 1.5.0
 */
/** @public */
export const DEFAULTS = /* @__PURE__ */ Object.freeze({
  crawl: false,
  maxRoutes: 200,
  maxCrawlPasses: 5,
});

/** @public */
export interface SsgOptions extends PrerenderOptions {
  /**
   * #163: کشف مسیرهای بیشتر با دنبال‌کردن لینک‌های داخلی صفحه‌های رندرشده.
   * @default false
   */
  crawl?: boolean;
  /**
   * #163: سقف تعداد مسیرهایی که crawl اضافه می‌کند (محافظ در برابر گراف بی‌پایان).
   * @default 200
   */
  maxRoutes?: number;
  /**
   * #163: حداکثر تعداد گذرهای crawl پیش از توقف.
   * @default 5
   */
  maxCrawlPasses?: number;
}

const HREF_RE = /\bhref\s*=\s*["']([^"']+)["']/gi;
const SCHEME_RE = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i;
const IGNORED_SCHEME_RE = /^(?:mailto:|tel:|javascript:|data:|blob:)/i;
const ASSET_EXT_RE = /\.[a-z0-9]{1,8}$/i;

/** لینک‌های داخلی یک صفحهٔ HTML را به مسیر نرمال‌شده تبدیل می‌کند. */
function internalRoutes(html: string, pageUrl: string): string[] {
  const out: string[] = [];
  HREF_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = HREF_RE.exec(html)) !== null) {
    const href = match[1]!.trim();
    if (href === '' || href.startsWith('#') || href.startsWith('?')) continue;
    if (SCHEME_RE.test(href) || IGNORED_SCHEME_RE.test(href)) continue;
    let url: URL;
    try {
      url = new URL(
        href.startsWith('/') ? href : `${pageUrl.replace(/\/+$/, '')}/${href}`,
        'https://ssg.invalid',
      );
    } catch {
      continue;
    }
    if (url.origin !== 'https://ssg.invalid') continue;
    const path = url.pathname;
    if (path !== '/' && ASSET_EXT_RE.test(path)) continue; // فایل asset، نه مسیر صفحه
    out.push(path.length > 1 ? path.replace(/\/+$/, '') : '/');
  }
  return out;
}

/** مسیر فایل خروجی (`blog/a.html`) را به مسیر صفحه (`/blog/a`) برمی‌گرداند. */
function fileToRoute(file: string): string {
  const withoutIndex = file.replace(/(?:^|\/)index\.html$/, '');
  const stripped = withoutIndex.endsWith('.html')
    ? withoutIndex.slice(0, -'.html'.length)
    : withoutIndex;
  return stripped === '' ? '/' : `/${stripped}`;
}

/**
 * #163: prerender ایستای مسیرها.
 *
 * بدون `crawl` دقیقاً همان قرارداد `@zenith/ssr` را اجرا می‌کند. با `crawl: true`
 * پس از هر گذر، لینک‌های داخلی صفحه‌های تولیدشده استخراج و به مسیرها اضافه
 * می‌شوند تا سقف `maxRoutes` یا توقف کشف؛ سپس یک گذر نهایی با sitemap/robots
 * اجرا می‌شود تا نقشهٔ سایت شامل مسیرهای کشف‌شده باشد.
 *
 * @public
 */
export async function prerender(options: SsgOptions): Promise<PrerenderArtifacts> {
  if (options.crawl !== true) return prerenderStatic(options);

  const maxRoutes = Math.max(1, options.maxRoutes ?? DEFAULTS.maxRoutes);
  const maxPasses = Math.max(1, options.maxCrawlPasses ?? DEFAULTS.maxCrawlPasses);
  const discovered = new Set<string>();
  let routes: PrerenderOptions['routes'] = [...options.routes];

  for (let pass = 0; pass < maxPasses; pass++) {
    const artifacts = await prerenderStatic({
      ...options,
      routes,
      sitemap: false,
      robots: false,
    });
    const known = new Set(routes.map((route) => (typeof route === 'string' ? route : route.path)));
    const found: string[] = [];
    for (const [file, html] of artifacts.files) {
      if (!file.endsWith('.html')) continue;
      for (const route of internalRoutes(html, fileToRoute(file))) {
        if (known.has(route) || discovered.has(route)) continue;
        discovered.add(route);
        found.push(route);
      }
    }
    if (found.length === 0) break;
    const room = maxRoutes - routes.length;
    if (room <= 0) break;
    routes = [...routes, ...found.slice(0, room)];
  }

  return prerenderStatic({ ...options, routes });
}

/**
 * #163: نوشتن خروجی prerender روی دیسک. مسیرها نسبت به `outDir` تفسیر می‌شوند و
 * هر مسیری که از `outDir` بیرون بزند (`..`، مسیر مطلق) رد می‌شود.
 *
 * @public
 */
export async function writePrerenderOutput(
  artifacts: PrerenderArtifacts,
  outDir: string,
): Promise<string[]> {
  const root = resolve(outDir);
  const written: string[] = [];
  for (const [file, content] of artifacts.files) {
    const target = resolve(root, file);
    if (target !== root && !target.startsWith(`${root}${sep}`)) {
      throw new ZenithError({
        code: 'ZEN-1821',
        category: 'SSR',
        message: `Refusing to write "${file}" outside the output directory.`,
        suggestion: 'مسیر خروجی باید نسبی و داخل outDir باشد (بدون .. یا مسیر مطلق).',
        context: { file, outDir },
      });
    }
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, 'utf8');
    written.push(file);
  }
  return written;
}
