import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const SCRIPT = join(ROOT, 'scripts', 'build-package.mjs');

describe('build-package resolves packages from the repository root (#38 / DEC-058)', () => {
  it('reports the repository-root path, not packages/<pkg>/packages, when cwd is a workspace', () => {
    const workspace = join(ROOT, 'packages', 'ui');
    const result = spawnSync(process.execPath, [SCRIPT, '__missing_cwd_probe__'], {
      cwd: workspace,
      encoding: 'utf8',
    });
    expect(result.status).not.toBe(0);
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
    expect(output).toMatch(/packages[\\/]__missing_cwd_probe__[\\/]src[\\/]index\.ts/);
    expect(output).not.toMatch(/packages[\\/]ui[\\/]packages[\\/]__missing_cwd_probe__/);
  });
});
