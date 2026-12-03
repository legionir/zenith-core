import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { auditPackages } from '../pack-audit.mjs';

describe('Published package tarball & ATTW types resolution audit (#74)', () => {
  it('verifies files allowlist, LICENSE/README presence, and ATTW types-first exports across all 63 publishable packages', () => {
    const res = auditPackages(process.cwd(), { runNpmPack: false });
    expect(res.errors).toEqual([]);
    expect(res.ok).toBe(true);
    // 63 = every non-private package dir; the hardcoded count tracks package
    // growth (was 49 before the #160s packages landed) — auditPackages
    // enumerates the live workspace, so this must match its enumeration.
    expect(res.checked).toBe(63);
  });

  it('runs pack-audit --pack in the CI package-lint job', () => {
    const wf = readFileSync(join(process.cwd(), '.github/workflows/main.yml'), 'utf8');
    expect(wf).toContain('node scripts/pack-audit.mjs --pack');
  });
});
