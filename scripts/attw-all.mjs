#!/usr/bin/env node
/**
 * #74 — "Are the types wrong?" for every publishable package.
 *
 *   node scripts/attw-all.mjs         (after `npm run build`)
 *
 * Packs each package exactly like `npm publish` would and feeds the tarball to
 * @arethetypeswrong/core. Dual (ESM+CJS) packages must be clean under every resolution mode
 * (node10, node16 from CJS / from ESM, bundler). ESM-only packages (no `require` condition,
 * DEC-027) are checked with the `esm-only` profile: node10 and node16-from-CJS are skipped, since
 * CommonJS consumers reach them through `require(esm)` which attw reports as a warning.
 */
import { checkPackage, createPackageFromTarballData } from '@arethetypeswrong/core';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDualEntry } from './lib/exports-shape.mjs';
import { spawnNpmAsync } from './lib/proc.mjs';

const SKIP = new Set(['devtools-extension', 'vscode-extension']);
/** resolution modes ignored for ESM-only packages (attw's `esm-only` profile). */
const ESM_ONLY_IGNORED = new Set(['node10', 'node16-cjs']);

/** هم‌روندی محدود: `npm pack` هر پکیج I/O/CDN سبک است؛ سری‌وار روی runner کند از سقف تست می‌زد (DEC-054). */
const PACK_CONCURRENCY = 4;

export async function attwAll(root = process.cwd()) {
  const tmp = mkdtempSync(join(tmpdir(), 'attw-'));
  try {
    const dirs = readdirSync(join(root, 'packages')).sort();
    const results = new Array(dirs.length);
    let next = 0;

    /** @returns {Promise<{ checked: number, failure?: { pkg: string, dual?: boolean, problems: string[] } }>} */
    const checkOne = async (dir) => {
      const pkgDir = join(root, 'packages', dir);
      const manifestPath = join(pkgDir, 'package.json');
      if (SKIP.has(dir) || !existsSync(manifestPath)) return { checked: 0 };
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      if (manifest.private || !existsSync(join(pkgDir, 'dist'))) return { checked: 0 };

      const pack = await spawnNpmAsync(['pack', '--json', '--pack-destination', tmp], {
        cwd: pkgDir,
        encoding: 'utf8',
      });
      if (pack.status !== 0) {
        return {
          checked: 0,
          failure: { pkg: manifest.name, problems: [`npm pack failed: ${pack.stderr}`] },
        };
      }
      const filename = JSON.parse(pack.stdout)[0].filename;
      const tarball = join(tmp, filename);
      try {
        const analysis = await checkPackage(createPackageFromTarballData(readFileSync(tarball)));
        if (analysis.types === false) return { checked: 1 }; // untyped package: nothing to verify

        const dual = isDualEntry(manifest.exports?.['.']);
        const problems = (analysis.problems ?? [])
          .filter((p) => {
            // Dual / ESM-only is a per-ENTRYPOINT property, not per-package: a
            // dual root can own ESM-only subpaths (ssr ./edge, expressions
            // ./internal), whose node10 / node16-cjs problems are the esm-only
            // profile's ignored modes. A problem without an entrypoint falls
            // back to the root shape.
            const entry = p.entrypoint ? manifest.exports?.[p.entrypoint] : manifest.exports?.['.'];
            return isDualEntry(entry) || !ESM_ONLY_IGNORED.has(p.resolutionKind);
          })
          .map(
            (p) =>
              `${p.kind}${p.resolutionKind ? ` [${p.resolutionKind}]` : ''}${
                p.entrypoint ? ` ${p.entrypoint}` : ''
              }${p.fileName ? ` (${p.fileName})` : ''}`,
          );
        return problems.length > 0
          ? { checked: 1, failure: { pkg: manifest.name, dual, problems } }
          : { checked: 1 };
      } finally {
        rmSync(tarball, { force: true });
      }
    };

    const worker = async () => {
      while (next < dirs.length) {
        const idx = next++;
        results[idx] = await checkOne(dirs[idx]);
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(PACK_CONCURRENCY, dirs.length) }, () => worker()),
    );

    // ادغام به ترتیب مرتبِ پکیج‌ها ⇒ خروجی/ترتیب `failures` مستقل از زمان‌بندی هم‌روندی.
    let checked = 0;
    const failures = [];
    for (const r of results) {
      checked += r.checked;
      if (r.failure) failures.push(r.failure);
    }
    return { checked, failures };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { checked, failures } = await attwAll(resolve('.'));
  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`❌ ${f.pkg} (${f.dual ? 'dual' : 'esm-only'})`);
      for (const p of f.problems) console.error(`    ${p}`);
    }
    console.error(`attw: ${failures.length}/${checked} packages have type-resolution problems.`);
    process.exit(1);
  }
  console.log(`✅ attw (#74): ${checked} packages — types resolve correctly under every mode.`);
}
