import { describe, it, expect } from 'vitest';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import esbuild from 'esbuild';
import { runInNewContext } from 'node:vm';

const ROOT = process.cwd();

const workspaceSourcePlugin = {
  name: 'zenith-workspace-src',
  setup(build) {
    build.onResolve({ filter: /^@zenith\// }, (args) => {
      const rest = args.path.slice('@zenith/'.length);
      const [pkg, ...sub] = rest.split('/');
      const pkgJson = JSON.parse(readFileSync(join(ROOT, 'packages', pkg, 'package.json'), 'utf8'));
      const entry = sub.length > 0 ? `${sub.join('/')}.ts` : 'index.ts';
      return {
        path: join(ROOT, 'packages', pkg, 'src', entry),
        sideEffects: pkgJson.sideEffects === false ? false : undefined,
      };
    });
    build.onResolve({ filter: /^zenith$/ }, () => ({
      path: join(ROOT, 'packages/zenith/src/index.ts'),
      sideEffects: false,
    }));
    build.onResolve({ filter: /^\.\.?\// }, (args) => {
      if (!args.importer.includes('/packages/')) return undefined;
      const m = args.importer.match(/\/packages\/([^/]+)\//);
      if (!m) return undefined;
      const pkg = m[1];
      const pkgJson = JSON.parse(readFileSync(join(ROOT, 'packages', pkg, 'package.json'), 'utf8'));
      const resolvedPath = join(
        args.resolveDir,
        args.path.endsWith('.ts') ? args.path : `${args.path}.ts`,
      );
      if (pkgJson.sideEffects === false) {
        return { path: resolvedPath, sideEffects: false };
      }
      if (
        pkg === 'router' &&
        (args.path === './outlet' || args.path === './ssr-route' || args.path === './als-holder')
      ) {
        // آینهٔ `sideEffects: ['./dist/index.js']` در pkg.json router:
        // همهٔ ماژول‌های فرعی بدون side-effect هستند و می‌توانند از گراف
        // inputهای سبک (مثل `navigate` بدون runWithRoute) حذف شوند (#87/#39).
        return { path: resolvedPath, sideEffects: false };
      }
      return undefined;
    });
  },
};

async function measureBundleGzipBytes(code) {
  const result = await esbuild.build({
    stdin: {
      contents: code,
      resolveDir: ROOT,
      sourcefile: 'tree-shake-entry.ts',
      loader: 'ts',
    },
    bundle: true,
    minify: true,
    treeShaking: true,
    format: 'esm',
    target: 'es2022',
    platform: 'browser',
    write: false,
    plugins: [workspaceSourcePlugin],
  });
  const text = result.outputFiles[0].text;
  const gzipped = gzipSync(Buffer.from(text, 'utf8'));
  return { rawBytes: Buffer.byteLength(text, 'utf8'), gzipBytes: gzipped.byteLength, text };
}

describe('Real tree-shaking verification (#87)', () => {
  // Budget for a `signal`-only import is 3.5 KB gzip (owner decision 2026-12-03,
  // option (b): raise the 3 KB budget). Measured 2026-12-03 on merged v1.5:
  // `zenith` 3231 gzip / `@zenith/runtime` 3366 gzip. The retained ~8 kB raw is
  // dominated by the error hub pulled in via scheduler-flush's error reporting
  // (post-#115 error-model unification); micro-shrinks measured only -20 gzip,
  // and decoupling the hub would change behaviour (effect errors would stop
  // reaching onError/getErrorHistory), so the budget was raised instead.
  const SIGNAL_ONLY_GZIP_BUDGET = 3.5 * 1024;

  it('importing only `signal` from `zenith` produces <= 3.5KB gzip and excludes router/walker/http', async () => {
    const { gzipBytes, text } = await measureBundleGzipBytes(
      `import { signal } from 'zenith'; console.log(signal(0).get());`,
    );
    expect(gzipBytes).toBeLessThanOrEqual(SIGNAL_ONLY_GZIP_BUDGET);
    expect(text).not.toContain('popstate');
    expect(text).not.toContain('XMLHttpRequest');
  });

  it('importing only `signal` from `@zenith/runtime` produces <= 3.5KB gzip', async () => {
    const { gzipBytes, text } = await measureBundleGzipBytes(
      `import { signal } from '@zenith/runtime'; console.log(signal(0).get());`,
    );
    expect(gzipBytes).toBeLessThanOrEqual(SIGNAL_ONLY_GZIP_BUDGET);
    expect(text).not.toContain('zen-virtual-list');
    expect(text).not.toContain('zenith:legacy-auth-owner');
    expect(text).not.toContain('Authentication reset failed.');
  });

  it('keeps lazy Auth ownership and observable reset registration in a minified consumer', async () => {
    const { text } = await measureBundleGzipBytes(`
      import { configureAuth, defaultApp } from '@zenith/runtime';
      import { getDefaultAuth } from '@zenith/auth';
      import { runGlobalResets } from '@zenith/errors';
      configureAuth({ autoRefresh: false });
      const previous = getDefaultAuth();
      const owner = defaultApp();
      globalThis.ownerChecks = [owner.registries.auth.get('default') === previous];
      runGlobalResets();
      globalThis.ownerChecks.push(owner.registries.auth.list().length === 0);
      globalThis.ownerChecks.push(defaultApp() !== owner);
      globalThis.ownerChecks.push(getDefaultAuth() !== previous);
    `);
    const sandbox = {
      console,
      setTimeout,
      clearTimeout,
      queueMicrotask,
      URL,
      AbortController,
      // Standard platform global: schema's options helper clones its
      // defaults with structuredClone at module scope, so a consumer
      // bundle evaluates it on import — the sandbox must provide it
      // like any real browser/Node runtime does.
      structuredClone,
      __ZENITH_DEV__: false,
    };
    runInNewContext(text, sandbox, { timeout: 2000 });
    expect(Array.from(sandbox.ownerChecks)).toEqual([true, true, true, true]);
  });

  it('importing only `navigate` from `@zenith/router` produces <= 4KB gzip', async () => {
    const { gzipBytes } = await measureBundleGzipBytes(
      `import { navigate } from '@zenith/router'; console.log(typeof navigate);`,
    );
    expect(gzipBytes).toBeLessThanOrEqual(4 * 1024);
  });

  it('importing only `sanitizeHTML` from `@zenith/security` produces <= 4KB gzip', async () => {
    const { gzipBytes } = await measureBundleGzipBytes(
      `import { sanitizeHTML } from '@zenith/security'; console.log(sanitizeHTML('<b>ok</b>'));`,
    );
    expect(gzipBytes).toBeLessThanOrEqual(4 * 1024);
  });
});
