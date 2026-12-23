#!/usr/bin/env node
/**
 * #72 / DEC-044 — Lockstep release bump applier (`scripts/version-sync.mjs`)
 *
 * Computes the next lockstep version from the pending `.changeset/*.md` files
 * (`scripts/changeset.mjs`) and applies it to every version authority in the
 * workspace: the root manifest, the per-package manifests under `packages/`,
 * internal `@zenith/*` dependency/peer ranges, the CLI/template version tables
 * and the runtime version constants (`ZENITH_VERSION`, …).
 *
 * Usage:
 *   node scripts/version-sync.mjs                    # drift check vs the root version, exit 1 on drift
 *   node scripts/version-sync.mjs --write            # apply the changeset-computed next version
 *   node scripts/version-sync.mjs --write --version 2.0.0
 *   node scripts/version-sync.mjs --write --version=2.0.0-rc.1   # پیش‌انتشار (RC)
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeLockstepReleasePlan } from './changeset.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Version tables that mirror the lockstep release (refreshed at release time, #158). */
export const VERSION_TABLES = [
  'packages/cli/src/templates/versions.ts',
  'packages/templates/src/versions.ts',
];

/** Runtime constants that must equal the released lockstep version. */
export const VERSION_CONSTANTS = [
  { file: 'packages/zenith/src/index.ts', name: 'ZENITH_VERSION' },
  { file: 'packages/runtime-core/src/scope.ts', name: 'ZENITH_RUNTIME_CORE_VERSION' },
  { file: 'packages/devtools-core/src/core-options.ts', name: 'DEVTOOLS_HOOK_VERSION' },
  { file: 'packages/unplugin-zenith/src/vite.ts', name: 'PLUGIN_VERSION' },
];

/**
 * نسخه‌هایی که «ثابت» نیستند اما ماهیت نسخهٔ lockstep دارند (fallback و متادیتای ابزار):
 * با الگوی regex هدف‌دار بازنویسی می‌شوند و driftشان همانند constantها گیت می‌شود.
 */
export const VERSION_LITERALS = [
  {
    file: 'packages/create-zenith/src/program.ts',
    label: 'CLI version fallback',
    re: /(return\s+')(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(')/,
  },
  {
    file: 'packages/zenith/src/index.ts',
    label: 'assertCompatible lockstep doc',
    re: /(match the lockstep version \(`)(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(`\))/,
  },
  {
    file: 'packages/eslint-plugin/src/index.ts',
    label: 'eslint-plugin meta version',
    re: /(name:\s*'@zenith\/eslint-plugin',\s*version:\s*')(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(')/,
  },
];

// نسخهٔ پیش‌انتشار (RC) هم معتبر است: 2.0.0-rc.1 / 2.0.0-beta.2 …
const SEMVER_CORE = '\\d+\\.\\d+\\.\\d+(?:-[0-9A-Za-z.-]+)?';
const SEMVER = new RegExp(`^${SEMVER_CORE}$`);
const SEMVER_RANGE = new RegExp(`^(\\^|~)?(${SEMVER_CORE})$`);
const DEP_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** All workspace manifests, sorted by directory. */
export function workspaceManifests(root = ROOT) {
  const dir = join(root, 'packages');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((d) => existsSync(join(dir, d, 'package.json')))
    .sort()
    .map((d) => ({
      dir: d,
      path: join(dir, d, 'package.json'),
      pkg: readJson(join(dir, d, 'package.json')),
    }));
}

/** Names published from this workspace (the lockstep family). */
export function workspaceNames(root = ROOT) {
  const names = new Set(workspaceManifests(root).map((m) => m.pkg.name));
  names.add('zenith');
  return names;
}

/** Rewrite internal `@zenith/*` ranges to the target version, keeping the range prefix. */
function syncInternalDeps(pkg, names, target) {
  const hits = [];
  for (const field of DEP_FIELDS) {
    const deps = pkg[field];
    if (!deps) continue;
    for (const [name, range] of Object.entries(deps)) {
      if (!names.has(name)) continue;
      const m = String(range).match(SEMVER_RANGE);
      if (!m) continue;
      const next = `${m[1] ?? ''}${target}`;
      if (next !== range) {
        deps[name] = next;
        hits.push(`${field}:${name}:${range}->${next}`);
      }
    }
  }
  return hits;
}

function syncVersionTable(source, target, keys) {
  // Only entries that name a lockstep family member (workspace package or the `zenith`
  // umbrella) are rewritten — keys may be quoted or bare (the real tables mix both).
  const re = /([A-Za-z_$@][\w$@./-]*|'[^']+'|"[^"]+")\s*:\s*('[^']*'|"[^"]*")/g;
  let count = 0;
  const out = source.replace(re, (match, rawKey, rawValue) => {
    const key = rawKey.replace(/^['"]|['"]$/g, '');
    if (!keys.has(key) && key !== 'zenith' && !key.startsWith('@zenith/')) return match;
    const quote = rawValue[0];
    const version = rawValue.slice(1, -1);
    if (!SEMVER.test(version) || version === target) return match;
    count += 1;
    return `${rawKey}: ${quote}${target}${quote}`;
  });
  return { out, count };
}

/** مسیر نسبی با جداکنندهٔ POSIX — خروجی plan روی هر OS یکسان است. */
export function relPosix(root, path) {
  return relative(root, path).split(sep).join('/');
}

/**
 * یک فایل می‌تواند چند مرجع نسخه داشته باشد (`packages/zenith/src/index.ts` هم constant
 * و هم doc دارد). اگر هر pass مستقلاً روی محتوای «قبل از plan» بنویسد، pass دوم
 * اصلاح pass اول را بازنویسی می‌کند؛ پس هر تغییر روی خروجی انباشتهٔ همان فایل
 * اعمال می‌شود.
 */
function applyToEntry(files, path, rel, label, transform) {
  const existing = files.find((f) => f.path === path);
  const before = existing ? existing.before : readFileSync(path, 'utf8');
  const input = existing ? existing.after : before;
  const out = transform(input);
  if (out === input) return;
  if (existing) {
    existing.after = out;
    existing.changes.push(label);
    return;
  }
  files.push({ path, rel, before, after: out, changes: [label] });
}

function syncVersionConstant(source, name, target) {
  const re = new RegExp(
    `(export const ${name}\\s*=\\s*')(\\d+\\.\\d+\\.\\d+(?:-[0-9A-Za-z.-]+)?)(')`,
  );
  const m = source.match(re);
  if (!m || m[2] === target) return { out: source, count: 0 };
  return { out: source.replace(re, `$1${target}$3`), count: 1 };
}

/**
 * Everything a lockstep bump touches. Returns `{ current, target, bumpType, changesets, files }`
 * where each file entry carries `{ path, before, after, changes }`.
 */
export function planVersionSync({ root = ROOT, version } = {}) {
  const plan = computeLockstepReleasePlan(root);
  const target = version ?? plan.nextVersion;
  if (!SEMVER.test(target)) throw new Error(`Invalid target version: ${target}`);
  const names = workspaceNames(root);
  const files = [];

  const rootPath = join(root, 'package.json');
  const rootPkg = readJson(rootPath);
  if (rootPkg.version !== target) {
    files.push({
      path: rootPath,
      rel: relPosix(root, rootPath),
      before: readFileSync(rootPath, 'utf8'),
      after: `${JSON.stringify({ ...rootPkg, version: target }, null, 2)}\n`,
      changes: [`version:${rootPkg.version}->${target}`],
    });
  }

  for (const { dir, path, pkg } of workspaceManifests(root)) {
    const hits = syncInternalDeps(pkg, names, target);
    const versionChanged = pkg.version !== target;
    if (!versionChanged && hits.length === 0) continue;
    if (versionChanged) hits.unshift(`version:${pkg.version}->${target}`);
    files.push({
      path,
      rel: relPosix(root, path),
      before: readFileSync(path, 'utf8'),
      after: `${JSON.stringify({ ...pkg, version: target }, null, 2)}\n`,
      changes: hits.map((h) => `${dir}: ${h}`),
    });
  }

  for (const rel of VERSION_TABLES) {
    const path = join(root, rel);
    if (!existsSync(path)) continue;
    const before = readFileSync(path, 'utf8');
    const { out, count } = syncVersionTable(before, target, names);
    if (count > 0)
      files.push({
        path,
        rel: relPosix(root, path),
        before,
        after: out,
        changes: [`table entries: ${count}`],
      });
  }

  for (const { file, name } of VERSION_CONSTANTS) {
    const path = join(root, file);
    if (!existsSync(path)) continue;
    applyToEntry(files, path, relPosix(root, path), `${name}: <lockstep>`, (source) => {
      const { out, count } = syncVersionConstant(source, name, target);
      return count > 0 ? out : source;
    });
  }

  for (const { file, label, re } of VERSION_LITERALS) {
    const path = join(root, file);
    if (!existsSync(path)) continue;
    applyToEntry(files, path, relPosix(root, path), `${label}: <lockstep>`, (source) =>
      source.replace(re, (m, head, value, tail) =>
        value === target ? m : `${head}${target}${tail}`,
      ),
    );
  }

  return {
    current: plan.currentVersion,
    target,
    bumpType: plan.bumpType,
    changesets: plan.changesets,
    noteOnly: plan.changesets.filter((c) => c.releases.length === 0).map((c) => c.filename),
    files,
    root,
  };
}

function readRootVersion(root) {
  return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
}

function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  // هم `--version=X` و هم `--version X` پذیرفته می‌شود (help همین را می‌گوید).
  const versionArg =
    args.find((a) => a.startsWith('--version='))?.slice('--version='.length) ??
    (args.includes('--version') ? args[args.indexOf('--version') + 1] : undefined);
  // بدون `--write` فقط هم‌گامیِ همهٔ مراجع نسخه با نسخهٔ ریشه بررسی می‌شود (drift، قابل‌استفاده در CI).
  const sync = planVersionSync({
    version: versionArg ?? (write ? undefined : readRootVersion(ROOT)),
  });

  if (sync.files.length === 0) {
    console.log(
      `✅ version-sync: all authorities already at ${sync.target} (${relative(ROOT, sync.root) || '.'})`,
    );
    return;
  }

  console.log(
    `${write ? '✍️' : '⚠️'} version-sync: ${sync.current} -> ${sync.target} (${sync.bumpType ?? 'no bump'}), ${sync.files.length} file(s)`,
  );
  for (const f of sync.files) {
    const rel = f.rel ?? relPosix(sync.root, f.path);
    for (const c of f.changes) console.log(`  • ${rel} — ${c}`);
  }
  if (!write) {
    console.error(
      `\n❌ مراجع نسخه با نسخهٔ ریشه (${sync.current}) هم‌گام نیستند — ابتدا --write را در PR نسخه اجرا کنید.`,
    );
    process.exit(1);
  }
  for (const f of sync.files) writeFileSync(f.path, f.after);
  console.log(`\n✅ version-sync applied: ${sync.files.length} file(s) at ${sync.target}.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
