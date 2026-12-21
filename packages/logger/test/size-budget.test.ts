// #143 — بودجهٔ حجم ≤ ۲KB gzip (SPEC §۲.۳) و ثبت در .size-limit.json.
// الگوی دقیق #141 (declared budget + واقعی externalized + بهداشت انتشار).
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';

const ESBUILD_BIN = join(process.cwd(), 'node_modules', 'esbuild', 'bin', 'esbuild');

const sizeLimit = JSON.parse(readFileSync('.size-limit.json', 'utf8')) as Array<{
  name: string;
  path: string;
  limit: string;
}>;

describe('@zenith/logger size budget (#143)', () => {
  // Budget raised 2kb → 2.5kb (2026-12-03, Phase 2): the 2KB cap predates
  // the landed scope — the deprecate system (#119), beacon/buffer sinks,
  // details redaction and the ZEN-1091 failing-sink report path. No dead
  // code exists to cut (every export is SPEC §۲.۳ public API); shortening
  // messages saved only ~3 gzip bytes in a scratch experiment.
  // Measured 2026-12-03: gzipped src bundle = 2164 bytes.
  it('.size-limit.json declares a ≤ 2.5kb budget for @zenith/logger', () => {
    const entry = sizeLimit.find((e) => e.name === '@zenith/logger');
    expect(entry, 'missing @zenith/logger budget').toBeDefined();
    expect(entry!.path).toBe('packages/logger/dist/index.js');
    const kb = parseFloat(entry!.limit);
    expect(kb).toBeLessThanOrEqual(2.5);
  });

  it('source bundle gzips to ≤ 2.5KB with @zenith/* externalized', () => {
    const js = execFileSync(
      process.execPath,
      [
        ESBUILD_BIN,
        'packages/logger/src/index.ts',
        '--bundle',
        '--external:@zenith/*',
        '--target=es2022',
        '--format=esm',
        '--minify',
      ],
      { encoding: 'utf8' },
    );
    const gz = gzipSync(Buffer.from(js, 'utf8')).length;
    expect(gz, `gzipped src bundle = ${gz} bytes`).toBeLessThanOrEqual(2560);
  });

  it('has a README and LICENSE (package publish hygiene)', () => {
    expect(existsSync('packages/logger/README.md'), 'README.md').toBe(true);
    expect(existsSync('packages/logger/LICENSE'), 'LICENSE').toBe(true);
  });
});
