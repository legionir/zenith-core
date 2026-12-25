// scripts/build-demos.mjs — bundle the standalone UI-Kit demo projects.
//
// Each demo under `demos/<name>/` is a small plain-HTML RTL app using the
// Zenith Web Components (`demos/shared/zenith-client.ts`) and an in-browser
// mock REST API built with `@zenith/mock`. This script bundles every
// `demos/<name>/src/main.js` into `demos/<name>/dist/app.js` with esbuild and
// compiles the shared Tailwind stylesheet (`demos/shared/demo.css`) into
// `demos/<name>/dist/app.css`.
//
// CLI: `node scripts/build-demos.mjs` (or `npm run demos:build`)
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const demosDir = join(root, 'demos');
const sharedDir = join(demosDir, 'shared');
const packagesDir = resolve(root, '..', 'packages');

/** Workspace zenith-core / mock packages imported by the bundled UI Kit code. */
const WORKSPACE_IMPORTS = {
  '@zenith-core/state': 'state/dist/index.js',
  '@zenith-core/scheduler': 'scheduler/dist/index.js',
  '@zenith-core/errors': 'errors/dist/index.js',
  '@zenith-core/security': 'security/dist/index.js',
  '@zenith-core/shared': 'shared/dist/index.js',
  '@zenith-core/logger': 'logger/dist/index.js',
  '@zenith-core/schema': 'schema/dist/index.js',
  '@zenith-core/jalali': 'jalali/dist/index.js',
  '@zenith-core/mock': 'mock/dist/index.js',
  '@zenith/state': 'state/dist/index.js',
  '@zenith/state/internal': 'state/dist/internal.js',
  '@zenith/scheduler': 'scheduler/dist/index.js',
  '@zenith/scheduler/internal': 'scheduler/dist/internal.js',
  '@zenith/errors': 'errors/dist/index.js',
  '@zenith/errors/internal': 'errors/dist/internal.js',
  '@zenith/security': 'security/dist/index.js',
  '@zenith/shared': 'shared/dist/index.js',
  '@zenith/shared/internal': 'shared/dist/internal.js',
  '@zenith/logger': 'logger/dist/index.js',
  '@zenith/schema': 'schema/dist/index.js',
  '@zenith/jalali': 'jalali/dist/index.js',
  '@zenith/mock': 'mock/dist/index.js',
};

/** esbuild plugin: resolve bare workspace specifiers and the Angular shim. */
const workspacePlugin = {
  name: 'zenith-demo-workspace',
  setup(builder) {
    builder.onResolve({ filter: /^@angular\/core$/ }, () => ({
      path: join(sharedDir, 'angular-core-shim.ts'),
    }));
    builder.onResolve({ filter: /^@zenith-core\/.+$/ }, (args) => {
      const rel = WORKSPACE_IMPORTS[args.path];
      if (!rel) return null;
      const target = join(packagesDir, rel);
      if (!existsSync(target)) {
        throw new Error(
          `Missing workspace build for ${args.path}: ${target} (run the zenith-core build first)`,
        );
      }
      return { path: target };
    });
    builder.onResolve({ filter: /^@zenith\/.+$/ }, (args) => {
      const rel = WORKSPACE_IMPORTS[args.path];
      if (!rel) return null;
      const target = join(packagesDir, rel);
      if (!existsSync(target)) {
        throw new Error(
          `Missing workspace build for ${args.path}: ${target} (run the zenith-core build first)`,
        );
      }
      return { path: target };
    });
  },
};

function findDemos() {
  return readdirSync(demosDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'shared')
    .map((entry) => entry.name)
    .filter((name) => existsSync(join(demosDir, name, 'src', 'main.js')))
    .sort();
}

async function buildCss(demos) {
  const from = join(sharedDir, 'demo.css');
  // Drop `@source` directives whose target folder does not exist yet, so the
  // stylesheet can be compiled while some of the demos are still being built.
  const source = readFileSync(from, 'utf8')
    .split(/\r?\n/)
    .filter((line) => {
      const match = /^@source\s+"([^"]+)"/.exec(line.trim());
      if (!match) return true;
      return existsSync(resolve(sharedDir, match[1]));
    })
    .join('\n');
  const result = await postcss([tailwindcss()]).process(source, { from });
  return result.css;
}

async function buildDemo(name) {
  const dir = join(demosDir, name);
  const outDir = join(dir, 'dist');
  mkdirSync(outDir, { recursive: true });

  await build({
    entryPoints: [join(dir, 'src', 'main.js')],
    bundle: true,
    format: 'esm',
    target: ['es2022'],
    outfile: join(outDir, 'app.js'),
    plugins: [workspacePlugin],
    legalComments: 'none',
    logLevel: 'warning',
  });
  return outDir;
}

async function main() {
  const demos = findDemos();
  if (demos.length === 0) {
    console.error('[demos] no demos found under demos/*/src/main.js');
    process.exitCode = 1;
    return;
  }

  const css = await buildCss(demos);
  for (const name of demos) {
    const outDir = await buildDemo(name);
    writeFileSync(join(outDir, 'app.css'), css, 'utf8');
    console.log(`[demos] built ${name} -> demos/${name}/dist/{app.js,app.css}`);
  }
  console.log(`[demos] ${demos.length} demo(s) built (css ${(css.length / 1024).toFixed(1)} kB)`);
}

await main();
