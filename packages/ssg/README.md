# @zenith/ssg

تولید سایت استاتیک برای Zenith — prerender اعلانی، کشف مسیر با crawl روی لینک‌های داخلی، تولید `sitemap.xml` / `robots.txt` و نوشتن امن خروجی روی دیسک.

هستهٔ رندر بدون فایل‌سیستم در `@zenith/ssg` نیست؛ در `@zenith/ssr` قرار دارد و این پکیج لایهٔ L4 است که crawl و نوشتن خروجی را اضافه می‌کند.

## نصب و ورود

```bash
npm install @zenith/ssg
```

```ts
import {
  prerender,
  writePrerenderOutput,
  DEFAULTS,
  defineStaticRoutes,
  generateSitemapXml,
  generateRobotsTxt,
  type SsgOptions,
  type PrerenderOptions,
  type PrerenderArtifacts,
  type PrerenderReport,
  type StaticRouteDef,
  type RouterLikeRoute,
} from '@zenith/ssg';
```

> این پکیج فقط در سمت build/Node استفاده می‌شود (از `node:fs/promises` و `node:path` استفاده می‌کند).

## شروع سریع

```ts test
import { prerender, writePrerenderOutput, DEFAULTS } from '@zenith/ssg';

const artifacts = await prerender({
  routes: [
    '/',
    '/about',
    { path: '/blog/[slug]', getStaticPaths: () => ['/blog/a', '/blog/b'] },
    { path: '/draft', prerender: false },
  ],
  template: '<main id="app"></main>',
  crawl: true,
  maxRoutes: 100,
  maxCrawlPasses: 3,
  concurrency: 4,
  trailingSlash: false,
  sitemap: { hostname: 'https://example.com', changefreq: 'weekly', priority: 0.8 },
  robots: { userAgent: '*', disallow: ['/admin'], sitemapUrl: 'https://example.com/sitemap.xml' },
  failOnError: true,
  timeout: 15000,
});

const written: string[] = await writePrerenderOutput(artifacts, 'dist');

export const summary = {
  files: artifacts.files.size,
  rendered: artifacts.report.rendered,
  failed: artifacts.report.failed.length,
  written: written.length,
  crawl: DEFAULTS.crawl,
};
```

## API

| نماد | امضا | توضیح |
|---|---|---|
| `prerender` | `(options: SsgOptions) => Promise<PrerenderArtifacts>` | prerender مسیرها؛ بدون `crawl` دقیقاً همان قرارداد `@zenith/ssr` را اجرا می‌کند |
| `writePrerenderOutput` | `(artifacts: PrerenderArtifacts, outDir: string) => Promise<string[]>` | نوشتن همهٔ فایل‌های خروجی و `sitemap.xml`/`robots.txt` روی دیسک؛ فهرست مسیرهای نوشته‌شده را برمی‌گرداند |
| `DEFAULTS` | `{ crawl: false, maxRoutes: 200, maxCrawlPasses: 5 }` | پیش‌فرض‌های منجمد پکیج |
| `defineStaticRoutes` | `(routes: Array<string \| StaticRouteDef \| RouterLikeRoute>) => StaticRouteDef[]` | نرمال‌سازی مسیرها و حذف مواردی که `prerender: false` دارند |
| `generateSitemapXml` | `(urls: string[], opts?: { changefreq?, priority?, lastmod? }) => string` | تولید XML معتبر sitemap (بدون فایل‌سیستم) |
| `generateRobotsTxt` | `(opts?: boolean \| { userAgent?, disallow?, sitemapUrl? }) => string` | تولید محتوای `robots.txt` |
| `StaticRouteDef` | `{ path, prerender?, getStaticPaths?, head?, i18n?, state? }` | تعریف یک مسیر استاتیک |
| `RouterLikeRoute` | `{ path, meta? }` | شکل سازگار با router؛ `prerender`/`getStaticPaths` از `meta` هم خوانده می‌شوند |
| `PrerenderArtifacts` | `{ files: Map<string, string>; report: PrerenderReport }` | خروجی prerender: نگاشت مسیر فایل ← HTML و گزارش |
| `PrerenderReport` | `{ rendered, failed: Array<{ route, error }>, durationMs, routes }` | گزارش کامل build |

## گزینه‌ها (`SsgOptions`)

`SsgOptions` از `PrerenderOptions` در `@zenith/ssr` ارث می‌برد و سه گزینهٔ crawl اضافه می‌کند.

### گزینه‌های اضافه‌شدهٔ `@zenith/ssg`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `crawl` | `boolean` | `false` | پس از هر گذر، لینک‌های داخلی صفحه‌های HTML رندرشده را دنبال و مسیرهای جدید را اضافه می‌کند |
| `maxRoutes` | `number` | `200` | سقف تعداد مسیرهایی که crawl اضافه می‌کند (محافظ در برابر گراف بی‌پایان) |
| `maxCrawlPasses` | `number` | `5` | حداکثر تعداد گذرهای crawl پیش از توقف |

### گزینه‌های ارثی `PrerenderOptions`

| گزینه | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `routes` | `Array<string \| StaticRouteDef \| RouterLikeRoute>` | — (اجباری) | مسیرها؛ `defineStaticRoutes(...)` مسیرهای `getStaticPaths` را باز می‌کند |
| `template` | `string` | — (اجباری) | پوستهٔ HTML که برای هر مسیر رندر می‌شود |
| `app` | `RenderOptions['app']` | — | اپ اختیاری برای رندر (مثلاً خروجی `createApp`) |
| `renderPage` | `(route: StaticRouteDef, url: string) => Promise<string>` | — | رندر سفارشی هر مسیر به‌جای مسیر پیش‌فرض |
| `concurrency` | `number` | `4` | تعداد رندرهای موازی |
| `trailingSlash` | `boolean` | `false` | `false`: `/a` ⇒ `a.html`؛ `true`: `/a` ⇒ `a/index.html` |
| `sitemap` | `false \| { hostname: string; changefreq?: string; priority?: number }` | `false` | فایل `sitemap.xml` اضافه می‌کند |
| `robots` | `boolean \| { userAgent?: string; disallow?: string[]; sitemapUrl?: string }` | `false` | فایل `robots.txt` اضافه می‌کند |
| `failOnError` | `boolean` | `true` | خطای یک مسیر، build را شکست می‌دهد |
| `timeout` | `number` | `15000` | مهلت رندر هر مسیر (ms) |
| `state` | `Record<string, unknown> \| ((route, url) => Record<string, unknown>)` | — | state اولیهٔ هر صفحه |
| `head` | `SSRHeadInput \| string \| ((route, url) => SSRHeadInput \| string \| undefined)` | — | سرصفحهٔ هر صفحه |
| `i18n` | `SSRI18nInput \| ((route, url) => SSRI18nInput \| undefined)` | — | تنظیمات i18n هر صفحه |

## معنای crawl

با `crawl: true`، پس از هر گذر رندر، لینک‌های (`href`) همهٔ فایل‌های `.html` تولیدشده نسبت به URL همان صفحه resolve می‌شوند:

- فقط مسیرهای **same-origin** نگه داشته می‌شوند.
- URLهای خارجی، `mailto:`/`tel:`/`javascript:`/`data:`/`blob:`، fragmentها (`#…`)، queryها و مسیرهای شبیه asset (دارای پسوند فایل) نادیده گرفته می‌شوند.
- مسیرهای جدید اضافه می‌شوند تا وقتی یک گذر چیز جدیدی پیدا نکند، `maxRoutes` پر شود یا `maxCrawlPasses` گذر تمام شود.
- در پایان یک گذر نهایی با `sitemap`/`robots` روشن اجرا می‌شود تا نقشهٔ سایت همهٔ مسیرهای کشف‌شده را شامل شود.

## نوشتن خروجی

`writePrerenderOutput(artifacts, outDir)` پوشه‌های ناموجود را می‌سازد و هر artifact را با UTF-8 می‌نویسد. هر مسیری که نسبت به `outDir` به بیرون بزند (مثل `..` یا مسیر مطلق) **پیش از هر نوشتنی** با `ZEN-1821` رد می‌شود. خروجی، فهرست مسیرهای نوشته‌شده است.

## sitemap و robots

```ts test
import { generateSitemapXml, generateRobotsTxt } from '@zenith/ssg';

const xml = generateSitemapXml(
  ['https://example.com/', 'https://example.com/about'],
  { changefreq: 'weekly', priority: 0.8, lastmod: '2026-01-01' },
);
const robots = generateRobotsTxt({ userAgent: '*', disallow: ['/admin'], sitemapUrl: 'https://example.com/sitemap.xml' });

export const ok = xml.includes('<urlset') && robots.includes('Sitemap: https://example.com/sitemap.xml');
```

## خطاها

| کد | معنا |
|---|---|
| `ZEN-1821` | رندر یک مسیر شکست خورد یا مسیر خروجی ناامن بود (خروج از `outDir`) |
| `ZEN-1822` | دادهٔ زمان build (`getStaticPaths`) در دسترس نبود |

## CLI

نقطهٔ ورود CLI همان `zenith ssg` است (پکیج [`@zenith/cli`](../cli/README.md)).

## مستندات مرتبط

- [`@zenith/ssr`](../ssr/README.md) — هستهٔ رندر بدون فایل‌سیستم
- [`@zenith/cli`](../cli/README.md) — دستور `zenith ssg`
- [README ریشه](../../README.md)

## مجوز

MIT
