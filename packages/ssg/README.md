# @zenith/ssg

Static site generation for Zenith: declarative prerender, internal link crawl,
`sitemap.xml` / `robots.txt` and safe file output. The render core is
filesystem-free and lives in `@zenith/ssr`; this package is the L4 layer that
adds crawling and writes artifacts to disk.

```ts
import { prerender, writePrerenderOutput } from '@zenith/ssg';

const artifacts = await prerender({
  routes: ['/', '/about', { path: '/blog/[slug]', getStaticPaths: () => ['/blog/a'] }],
  template: '<main id="app"></main>',
  crawl: true,
  sitemap: { hostname: 'https://example.com' },
  robots: true,
});

await writePrerenderOutput(artifacts, 'dist');
```

## Options

`SsgOptions` extends `PrerenderOptions` from `@zenith/ssr`.

| Option | Type | Default | Notes |
|---|---|---|---|
| `routes` | `Array<string \| StaticRouteDef \| RouterLikeRoute>` | — | `defineStaticRoutes(...)` expands `getStaticPaths` |
| `template` | `string` | — | HTML shell rendered per route |
| `crawl` | `boolean` | `false` | Follow same-origin `href`s found in rendered pages |
| `maxRoutes` | `number` | `200` | Cap on routes added by crawling |
| `maxCrawlPasses` | `number` | `5` | Cap on crawl iterations |
| `concurrency` | `number` | `4` | Parallel renders |
| `trailingSlash` | `boolean` | `false` | `/a` → `a/index.html` instead of `a.html` |
| `sitemap` | `false \| { hostname; changefreq?; priority? }` | `false` | Adds `sitemap.xml` |
| `robots` | `boolean \| { userAgent?; disallow?; sitemapUrl? }` | `false` | Adds `robots.txt` |
| `failOnError` | `boolean` | `true` | Fail the build on a route error |
| `timeout` | `number` | `15000` | Per-route render timeout (ms) |

`DEFAULTS` is frozen and exported (`crawl: false`, `maxRoutes: 200`,
`maxCrawlPasses: 5`).

## Crawl semantics

With `crawl: true`, after each render pass the links of every produced `.html`
file are resolved against that page's URL. Only same-origin paths are kept;
external URLs, `mailto:`/`tel:`/`javascript:`/`data:`, fragments (`#…`), queries
and asset-like paths (a trailing file extension) are ignored. New paths are
added until a pass finds nothing new, `maxRoutes` is reached, or
`maxCrawlPasses` passes have run. A final pass renders every discovered route
and regenerates `sitemap.xml` / `robots.txt` for the complete set.

## Writing output

`writePrerenderOutput(artifacts, outDir)` creates missing directories and
writes every artifact as UTF-8. Any path that resolves outside `outDir`
(traversal or absolute) is rejected with `ZEN-1821` before anything is written.

## Errors

| Code | Meaning |
|---|---|
| `ZEN-1821` | A route failed to render (or its output path is unsafe) |
| `ZEN-1822` | Build-time data (`getStaticPaths`) was not available |

The CLI entry point is `zenith ssg` (see `@zenith/cli`).
