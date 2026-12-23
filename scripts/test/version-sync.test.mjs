// Tests for scripts/version-sync.mjs (DEC-044 — single source of truth for versions).
// Synthetic workspace fixtures + a real-repo lockstep gate: every version authority
// (manifests, internal ranges, version tables, runtime constants) must equal the root
// `package.json` version, so a two-version workspace can never pass CI again.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { planVersionSync, workspaceNames } from '../version-sync.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

let tmp;
afterEach(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
  tmp = undefined;
});

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
}

function writeText(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, value);
}

function makeFixture() {
  tmp = mkdtempSync(join(tmpdir(), 'zenith-version-sync-'));
  const root = tmp;
  writeJson(join(root, 'package.json'), {
    name: 'zenith-monorepo',
    version: '1.4.0',
    private: true,
  });
  writeJson(join(root, 'packages', 'state', 'package.json'), {
    name: '@zenith/state',
    version: '1.4.0',
  });
  writeJson(join(root, 'packages', 'ui', 'package.json'), {
    name: '@zenith/ui',
    version: '1.5.0',
    dependencies: { '@zenith/state': '1.4.0', '@zenith/errors': '2.0.0-rc.1' },
    peerDependencies: { '@zenith/state': '^1.4.0' },
    devDependencies: { typescript: '^5.6.0' },
  });
  writeText(
    join(root, 'packages', 'cli', 'src', 'templates', 'versions.ts'),
    "export const TEMPLATE_VERSIONS = {\n  zenith: '1.4.0',\n  '@zenith/ui': '1.5.0',\n};\n",
  );
  writeText(
    join(root, 'packages', 'zenith', 'src', 'index.ts'),
    "export const ZENITH_VERSION = '1.4.0';\n",
  );
  return root;
}

describe('#80 — چند مرجع نسخه در یک فایل، در یک pass کامل و بدون بازنویسی متقابل', () => {
  it('constant و doc هم‌فایل هر دو به نسخهٔ هدف می‌رسند و فایل فقط یک entry می‌گیرد', () => {
    const root = mkdtempSync(join(tmpdir(), 'zenith-version-sync-multi-'));
    tmp = root;
    writeJson(join(root, 'package.json'), {
      name: 'zenith-monorepo',
      version: '1.4.0',
      private: true,
    });
    writeJson(join(root, 'packages', 'state', 'package.json'), {
      name: '@zenith/state',
      version: '1.4.0',
    });
    // همان الگوی واقعی packages/zenith/src/index.ts: constant + doc هر دو مرجع نسخه‌اند و
    // هر کدام regex جدا دارند؛ اگر pass دوم روی محتوای اولیه بنویسد، fix اول پاک می‌شود.
    writeText(
      join(root, 'packages', 'zenith', 'src', 'index.ts'),
      "export const ZENITH_VERSION = '1.4.0';\n" + ' * match the lockstep version (`1.4.0`).\n',
    );

    const sync = planVersionSync({ root, version: '9.9.9' });

    const entries = sync.files.filter((f) => f.rel === 'packages/zenith/src/index.ts');
    expect(entries).toHaveLength(1);
    expect(entries[0].changes.sort()).toEqual([
      'ZENITH_VERSION: <lockstep>',
      'assertCompatible lockstep doc: <lockstep>',
    ]);
    expect(entries[0].after).toContain("export const ZENITH_VERSION = '9.9.9';");
    expect(entries[0].after).toContain('(`9.9.9`)');
    expect(entries[0].after).not.toContain('1.4.0');
    // هر مسیر فقط یک‌بار در plan می‌آید (وگرنه pass دوم، fix pass اول را بازنویسی می‌کند).
    const rels = sync.files.map((f) => f.rel);
    expect(new Set(rels).size).toBe(rels.length);
  });
});

describe('planVersionSync (DEC-044)', () => {
  it('synchronizes every version authority to the requested version', () => {
    const root = makeFixture();
    const sync = planVersionSync({ root, version: '2.0.0' });

    expect(sync.current).toBe('1.4.0');
    expect(sync.target).toBe('2.0.0');
    // `rel` همیشه POSIX است تا گیت روی windows-latest/macos-latest یکسان بماند (#81).
    expect(sync.files.map((f) => f.rel)).toEqual([
      'package.json',
      'packages/state/package.json',
      'packages/ui/package.json',
      'packages/cli/src/templates/versions.ts',
      'packages/zenith/src/index.ts',
    ]);

    const ui = sync.files.find((f) => f.rel.endsWith('ui/package.json'));
    const uiJson = JSON.parse(ui.after);
    expect(uiJson.version).toBe('2.0.0');
    expect(uiJson.dependencies).toEqual({
      '@zenith/state': '2.0.0',
      '@zenith/errors': '2.0.0-rc.1',
    });
    expect(uiJson.peerDependencies).toEqual({ '@zenith/state': '^2.0.0' });
    expect(uiJson.devDependencies).toEqual({ typescript: '^5.6.0' });

    const table = sync.files.find((f) => f.rel.endsWith('versions.ts'));
    expect(table.after).toContain("zenith: '2.0.0'");
    expect(table.after).toContain("'@zenith/ui': '2.0.0'");

    const constant = sync.files.find((f) => f.rel.endsWith('zenith/src/index.ts'));
    expect(constant.after).toBe("export const ZENITH_VERSION = '2.0.0';\n");
  });

  it('derives the target from the pending changesets when no version is given', () => {
    const root = makeFixture();
    writeText(
      join(root, '.changeset', 'bump.md'),
      '---\n"@zenith/ui": minor\n---\n\nA minor change.\n',
    );
    const sync = planVersionSync({ root });
    expect(sync.current).toBe('1.4.0');
    expect(sync.target).toBe('1.5.0');
    expect(sync.bumpType).toBe('minor');
  });

  it('leaves no drift once the plan has been applied (idempotent)', () => {
    const root = makeFixture();
    const sync = planVersionSync({ root, version: '2.0.0' });
    for (const file of sync.files) writeFileSync(file.path, file.after);

    const after = planVersionSync({ root });
    expect(after.current).toBe('2.0.0');
    expect(after.target).toBe('2.0.0');
    expect(after.files).toEqual([]);
  });

  it('rejects a non-semver target instead of writing a broken manifest', () => {
    const root = makeFixture();
    expect(() => planVersionSync({ root, version: 'two' })).toThrow(/Invalid target version/);
  });

  it('recognizes the lockstep family (all payload packages plus the umbrella)', () => {
    const root = makeFixture();
    const names = workspaceNames(root);
    expect(names.has('@zenith/state')).toBe(true);
    expect(names.has('@zenith/ui')).toBe(true);
    expect(names.has('zenith')).toBe(true);
    expect(names.has('typescript')).toBe(false);
  });
});

it('accepts a prerelease (RC) target and carries it through every authority', () => {
  const root = makeFixture();
  const sync = planVersionSync({ root, version: '2.0.0-rc.1' });
  expect(sync.target).toBe('2.0.0-rc.1');

  const ui = sync.files.find((f) => f.rel.endsWith('ui/package.json'));
  const uiJson = JSON.parse(ui.after);
  expect(uiJson.version).toBe('2.0.0-rc.1');
  expect(uiJson.peerDependencies).toEqual({ '@zenith/state': '^2.0.0-rc.1' });

  const constant = sync.files.find((f) => f.rel.endsWith('zenith/src/index.ts'));
  expect(constant.after).toBe("export const ZENITH_VERSION = '2.0.0-rc.1';\n");

  const table = sync.files.find((f) => f.rel.endsWith('versions.ts'));
  expect(table.after).toContain("zenith: '2.0.0-rc.1'");

  // پس از اعمال، هیچ drift دیگری نمی‌ماند (RC هم idempotent است).
  for (const file of sync.files) writeFileSync(file.path, file.after);
  expect(planVersionSync({ root }).files).toEqual([]);
});

it('rewrites version literals that are authorities without being `const` exports', () => {
  const root = makeFixture();
  writeText(
    join(root, 'packages', 'create-zenith', 'src', 'program.ts'),
    "export function cliVersion(): string {\n  return '1.4.0';\n}\n",
  );
  writeText(
    join(root, 'packages', 'eslint-plugin', 'src', 'index.ts'),
    "export const rule = { meta: { name: '@zenith/eslint-plugin', version: '1.4.0' } };\n",
  );
  const sync = planVersionSync({ root, version: '2.0.0' });

  const cli = sync.files.find((f) => f.rel.endsWith('program.ts'));
  expect(cli.rel).toBe('packages/create-zenith/src/program.ts');
  expect(cli.after).toContain("return '2.0.0';");

  const plugin = sync.files.find((f) => f.rel.endsWith('eslint-plugin/src/index.ts'));
  expect(plugin.after).toContain("version: '2.0.0'");
});

describe('planVersionSync (real repo — lockstep gate)', () => {
  it('every version authority equals the root version', () => {
    const rootVersion = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
    const sync = planVersionSync({ root: ROOT, version: rootVersion });
    if (sync.files.length > 0) {
      throw new Error(
        'version drift between package.json and:\n  ' + sync.files.map((f) => f.rel).join('\n  '),
      );
    }
    expect(sync.files).toEqual([]);
  });
});
