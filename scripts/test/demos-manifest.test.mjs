import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  loadManifest,
  auditDemos,
  checkSourceImportClosure,
  checkImportClosure,
  completeImportMap,
  syncSourceImportMaps,
  reachablePackageDirs,
  workspaceImportMap,
  relToRoot,
  rewriteForStage,
  stripEscapedSamples,
} from '../build-demos.mjs';

const ROOT = process.cwd();

describe('demos manifest and demo-site contract (#114)', () => {
  it('loads a well-formed manifest with unique slugs and on-disk paths', () => {
    const manifest = loadManifest(ROOT);
    expect(manifest.version).toBe(1);
    expect(manifest.demos.length).toBe(25);
    for (const entry of manifest.demos) {
      expect(existsSync(join(ROOT, entry.path)), entry.path).toBe(true);
    }
  });

  it('covers every demos/* directory exactly once', () => {
    const manifest = loadManifest(ROOT);
    const slugs = new Set(
      manifest.demos.filter((d) => d.path.startsWith('demos/')).map((d) => d.slug),
    );
    expect(slugs.size).toBe(23);
    for (const slug of slugs) {
      expect(existsSync(join(ROOT, 'demos', slug, 'index.html'))).toBe(true);
    }
  });

  it('matches every demos/index.html card to the manifest (no orphans either way)', () => {
    const manifest = loadManifest(ROOT);
    const cardsHtml = readFileSync(join(ROOT, manifest.index), 'utf8');
    const cards = [...cardsHtml.matchAll(/href="([a-z0-9-]+)\/index\.html"/g)].map((m) => m[1]);
    const manifestSlugs = manifest.demos
      .filter((d) => d.path.startsWith('demos/'))
      .map((d) => d.slug);
    expect([...cards].sort()).toEqual([...manifestSlugs].sort());
  });

  it('passes the source-only audit (importmaps resolve to workspace dist, no stray absolutes)', () => {
    const { failures, references } = auditDemos(ROOT);
    expect(failures).toEqual([]);
    // every demo wires at least one workspace package; integration wires many.
    expect(references.length).toBeGreaterThan(20);
    expect(references.every((r) => /^packages\/[^/]+\/dist\/.+/.test(r))).toBe(true);
  });

  it('source pages resolve their full module graph on their own (no stage-only importmap entries)', () => {
    expect(checkSourceImportClosure(ROOT)).toEqual([]);
  });

  it('source closure audit reports bare specifiers missing from a page importmap', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'zenith-import-closure-'));
    try {
      mkdirSync(join(tmp, 'demos', 'sample'), { recursive: true });
      mkdirSync(join(tmp, 'packages', 'state', 'dist'), { recursive: true });
      writeFileSync(
        join(tmp, 'packages', 'state', 'dist', 'index.js'),
        "import { internal } from '@zenith/state/internal';\nexport const state = internal;\n",
      );
      writeFileSync(
        join(tmp, 'demos', 'sample', 'index.html'),
        '<!doctype html><script type="importmap">{"imports":{"@zenith/state":"/packages/state/dist/index.js"}}</script>' +
          '<script type="module">import { state } from "@zenith/state"; console.log(state);</script>',
      );
      const problems = checkSourceImportClosure(tmp);
      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain('demos/sample/index.html: @zenith/state/internal');
      const html = readFileSync(join(tmp, 'demos', 'sample', 'index.html'), 'utf8');
      const completed = completeImportMap(html, {
        '@zenith/state/internal': '/packages/state/dist/internal.js',
      });
      expect(completed).toContain('@zenith/state/internal');
      expect(completed).toContain('"@zenith/state": "/packages/state/dist/index.js"');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('reports bare specifiers on source pages that have module scripts but no importmap', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'zenith-import-nomap-'));
    try {
      mkdirSync(join(tmp, 'demos', 'nomap'), { recursive: true });
      mkdirSync(join(tmp, 'demos', 'plain'), { recursive: true });
      writeFileSync(
        join(tmp, 'demos', 'nomap', 'index.html'),
        '<!doctype html><script type="module">import { signal } from "@zenith/state"; console.log(signal);</script>',
      );
      writeFileSync(
        join(tmp, 'demos', 'plain', 'index.html'),
        '<p>plain</p><script>console.log(1)</script>',
      );
      expect(checkSourceImportClosure(tmp)).toEqual([
        'demos/nomap/index.html: @zenith/state (imported by demos/nomap/index.html)',
      ]);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('staged closure follows external module scripts and respects extra importmap attributes', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'zenith-staged-closure-'));
    try {
      mkdirSync(join(tmp, 'src'), { recursive: true });
      mkdirSync(join(tmp, 'packages', 'state', 'dist'), { recursive: true });
      writeFileSync(
        join(tmp, 'packages', 'state', 'dist', 'index.js'),
        'export const state = 1;\n',
      );
      writeFileSync(
        join(tmp, 'src', 'app.js'),
        "import { state } from '@zenith/state';\nconsole.log(state);\n",
      );
      const pagePath = join(tmp, 'index.html');
      writeFileSync(
        pagePath,
        '<script type="module" src="/src/app.js"></script>' +
          '<script defer data-x="1" type=\'importmap\'>{"imports":{}}</script>',
      );
      const bad = checkImportClosure(tmp, ['index.html']);
      expect(bad).toEqual(['index.html: @zenith/state (imported by src/app.js)']);

      writeFileSync(join(tmp, 'nomap.html'), '<script type="module" src="/src/app.js"></script>');
      expect(checkImportClosure(tmp, ['nomap.html'])).toEqual([
        'nomap.html: @zenith/state (imported by src/app.js)',
      ]);

      writeFileSync(
        pagePath,
        '<script type="module" src="/src/app.js"></script>' +
          '<script defer data-x="1" type=\'importmap\'>' +
          '{"imports":{"@zenith/state":"./packages/state/dist/index.js"}}</script>',
      );
      expect(checkImportClosure(tmp, ['index.html'])).toEqual([]);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('merges and syncs importmaps written with reordered or extra attributes', () => {
    const html =
      '<script type="module" src="/app.js"></script>' +
      '<script defer data-x="1" type=\'importmap\'>{"imports":{"@zenith/state":"/packages/state/dist/index.js"}}</script>';
    const completed = completeImportMap(html, {
      '@zenith/state': '/packages/state/dist/other.js',
      '@zenith/cache': '/packages/cache/dist/index.js',
    });
    expect(completed).toContain('<script defer data-x="1" type=\'importmap\'>');
    expect(completed).toContain('"@zenith/state": "/packages/state/dist/index.js"');
    expect(completed).toContain('"@zenith/cache": "/packages/cache/dist/index.js"');
    expect(completed).toContain('<script type="module" src="/app.js"></script>');

    const tmp = mkdtempSync(join(tmpdir(), 'zenith-sync-map-'));
    try {
      mkdirSync(join(tmp, 'demos', 'sample'), { recursive: true });
      for (const [slug, name] of [
        ['state', '@zenith/state'],
        ['cache', '@zenith/cache'],
      ]) {
        mkdirSync(join(tmp, 'packages', slug, 'dist'), { recursive: true });
        writeFileSync(
          join(tmp, 'packages', slug, 'package.json'),
          JSON.stringify({ name, exports: { '.': './dist/index.js' } }),
        );
        writeFileSync(join(tmp, 'packages', slug, 'dist', 'index.js'), 'export {};\n');
      }
      const page = join(tmp, 'demos', 'sample', 'index.html');
      writeFileSync(page, html);
      expect(syncSourceImportMaps(tmp)).toEqual(['demos/sample/index.html']);
      const synced = readFileSync(page, 'utf8');
      expect(synced).toContain('"@zenith/cache": "/packages/cache/dist/index.js"');
      expect(synced).toContain("type='importmap'");
      expect(syncSourceImportMaps(tmp)).toEqual([]);
      expect(workspaceImportMap(tmp)['@zenith/cache']).toBe('/packages/cache/dist/index.js');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('stages only browser-reachable packages, not Node-only importmap targets', () => {
    const reachable = reachablePackageDirs(ROOT, workspaceImportMap(ROOT));
    expect(reachable.has('state')).toBe(true);
    expect(reachable.has('ui')).toBe(true);
    for (const slug of ['cli', 'templates', 'unplugin-zenith', 'language-server']) {
      expect(reachable.has(slug), slug).toBe(false);
    }
  });

  it('links every root-homage demo card to a manifest path', () => {
    const manifest = loadManifest(ROOT);
    const home = readFileSync(join(ROOT, manifest.home), 'utf8');
    const links = [...home.matchAll(/href="(demos\/[a-z0-9-]+\/index\.html)"/g)].map((m) => m[1]);
    const manifestPaths = new Set(manifest.demos.map((d) => d.path));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(manifestPaths.has(link), link).toBe(true);
  });

  it('computes stage-relative prefixes by file depth', () => {
    expect(relToRoot('index.html')).toBe('');
    expect(relToRoot('demos/index.html')).toBe('../');
    expect(relToRoot('demos/auth/index.html')).toBe('../../');
    expect(relToRoot('packages/state/dist/index.js')).toBe('../../../');
  });

  it('relativizes root-absolute refs and leaves router/API/escaped samples alone', () => {
    const deep = rewriteForStage(
      '<script type="importmap">{"imports":{"@zenith/a":"/packages/a/dist/index.js"}}</script>' +
        '<script src="/dashboard/src/main.js"></script>' +
        '<a href="/index.html">x</a><a href="/demos/">y</a>' +
        '<zen-route path="/about" src="/demos/router/pages/about.html"></zen-route>',
      'demos/router/index.html',
    );
    expect(deep).toContain('"../../packages/a/dist/index.js"');
    expect(deep).toContain('src="../../dashboard/src/main.js"');
    expect(deep).toContain('href="../../index.html"');
    expect(deep).toContain('href="../../demos/"');
    expect(deep).toContain('src="../../demos/router/pages/about.html"');
    // route semantics and API contracts are not URLs and stay put.
    expect(deep).toContain('path="/about"');
    const shallow = rewriteForStage(
      '<a href="/index.html">x</a><script>fetch("/api/items")</script>',
      'index.html',
    );
    expect(shallow).toContain('href="index.html"');
    expect(shallow).toContain('fetch("/api/items")');
    expect(stripEscapedSamples('&lt;zen-route src="/pages/x.html"&gt;')).not.toContain('src="/');
  });
});
