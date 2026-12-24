import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isWithinRoot } from '../lib/e2e-server-path.mjs';

const ROOT = resolve(process.cwd());
const SERVER = readFileSync(join(ROOT, 'scripts/e2e-server.mjs'), 'utf8');

describe('e2e static server paths are cross-platform (#33 / DEC-058)', () => {
  it('accepts files under the root on both POSIX and Windows separators', () => {
    expect(isWithinRoot(ROOT, join(ROOT, 'e2e', 'app-harness.html'))).toBe(true);
    expect(isWithinRoot(ROOT, ROOT)).toBe(true);
    expect(isWithinRoot(ROOT, join(ROOT, 'packages', 'ui', 'dist', 'index.js'))).toBe(true);
  });

  it('rejects traversal, sibling prefixes and different roots', () => {
    expect(isWithinRoot(ROOT, join(ROOT, '..', 'secret.txt'))).toBe(false);
    expect(isWithinRoot(ROOT, `${ROOT}-evil/file.txt`)).toBe(false);
    expect(isWithinRoot(join(ROOT, 'e2e'), join(ROOT, 'packages', 'x.ts'))).toBe(false);
    expect(isWithinRoot(join(ROOT, 'e2e'), join(ROOT, 'e2e', '..foo.txt'))).toBe(true);
  });

  it('does not use a hard-coded "/" prefix check on Windows', () => {
    expect(SERVER).toContain('isWithinRoot(ROOT, absPath)');
    expect(SERVER).not.toContain("startsWith(ROOT + '/')");
  });

  it('answers /favicon.ico with 204 so browsers never log a spurious 404', () => {
    expect(SERVER).toMatch(/=== '\/favicon\.ico'[\s\S]*?res\.writeHead\(204\)\.end\(\)/);
  });
});
