import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { deriveDistTag, prereleaseOf, LATEST_DIST_TAG } from '../lib/release-lane.mjs';
import { releasePolicy } from '../lib/release-policy.mjs';

describe('scripts/lib/release-lane.mjs — کانال RC (#80/DEC-048)', () => {
  it('stable فقط به latest نگاشت می‌شود', () => {
    for (const version of ['0.0.1', '2.0.0', '10.20.30'])
      expect(deriveDistTag(version)).toBe(LATEST_DIST_TAG);
  });

  it('پیش‌انتشار به نخستین شناسهٔ خودش نگاشت می‌شود (rc/beta/alpha/next)', () => {
    expect(deriveDistTag('2.0.0-rc.1')).toBe('rc');
    expect(deriveDistTag('2.0.0-rc.10')).toBe('rc');
    expect(deriveDistTag('2.0.0-beta.3')).toBe('beta');
    expect(deriveDistTag('1.5.0-alpha')).toBe('alpha');
    expect(deriveDistTag('2.0.0-next-1')).toBe('next');
  });

  it('ورودی نامعتبر dist-tag نمی‌سازد (fail-closed)', () => {
    for (const version of ['', 'nope', '2.0', 'v2.0.0', '2.0.0-', '  '])
      expect(deriveDistTag(version)).toBeNull();
    expect(prereleaseOf('2.0.0')).toBeNull();
    expect(prereleaseOf('2.0.0-RC.1')).toBe('rc.1');
    expect(prereleaseOf('nope')).toBeUndefined();
  });

  it('policy انتشار، پیش‌انتشار زیر latest و stable زیر dist-tag غیرِ latest را رد می‌کند', () => {
    const fixture = (version, distTag) => ({
      env: {
        GITHUB_ACTIONS: 'true',
        GITHUB_EVENT_NAME: 'push',
        GITHUB_REF_TYPE: 'tag',
        GITHUB_REF: `refs/tags/v${version}`,
        ACTIONS_ID_TOKEN_REQUEST_URL: 'unit-fixture',
        ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'unit-fixture',
      },
      version,
      npmVersion: '11.21.1',
      distTag,
    });
    expect(releasePolicy(fixture('2.0.0-rc.1', deriveDistTag('2.0.0-rc.1')))).toBeNull();
    expect(releasePolicy(fixture('2.0.0', deriveDistTag('2.0.0')))).toBeNull();
    expect(releasePolicy(fixture('2.0.0-rc.1', 'latest'))).toContain('prerelease');
    expect(releasePolicy(fixture('2.0.0', 'rc'))).toContain('stable');
    expect(releasePolicy(fixture('2.0.0-rc.1', null))).toContain('dist-tag');
    expect(releasePolicy(fixture('2.0.0-rc.1', undefined))).toContain('dist-tag');
  });

  it('کد انتشار dist-tag را از نسخه مشتق می‌کند، نه از پرچم دستی', () => {
    const script = readFileSync('scripts/release.mjs', 'utf8');
    expect(script).toContain("from './lib/release-lane.mjs'");
    expect(script).toContain('deriveDistTag(');
    expect(script).toContain("'--tag', distTag");
    expect(script).not.toMatch(/--tag',\s*options\./);
    // RC نباید به‌عنوان «Latest release» گیت‌هاب علامت بخورد.
    const main = readFileSync('.github/workflows/main.yml', 'utf8');
    expect(main).toContain("prerelease: ${{ contains(github.ref_name, '-') }}");
  });
});
