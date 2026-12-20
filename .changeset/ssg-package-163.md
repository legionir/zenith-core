---
"@zenith/ssg": minor
---

#163: `@zenith/ssg` (L4) added as the static-site-generation layer.

- Re-exports the filesystem-free core from `@zenith/ssr` (`defineStaticRoutes`,
  `prerender`, `generateSitemapXml`, `generateRobotsTxt`, and its types).
- `prerender(options)` now accepts `crawl`, `maxRoutes` and `maxCrawlPasses`:
  same-origin links found in rendered pages are followed until the graph is
  exhausted or the caps are hit, then a final pass regenerates sitemap/robots.
- `writePrerenderOutput(artifacts, outDir)` writes artifacts as UTF-8, creating
  directories, and rejects any path that escapes `outDir` with `ZEN-1821`.
- `DEFAULTS` is frozen (`crawl: false`, `maxRoutes: 200`, `maxCrawlPasses: 5`).
