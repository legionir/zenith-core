// scripts/test/audit-gate.test.mjs
// #13/#65/#266: گیت audit وابستگی‌ها با استثنای مستند، dev-only و منقضی‌شونده.
// این تست رفتار گیت را روی گزارش‌های ساختگیِ هم‌شکل با `npm audit --json` می‌سنجد،
// وگرنه «سبز شدن» می‌توانست نتیجهٔ نبودِ advisory یا تضعیف گام CI باشد.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  collectFindings,
  checkProductionReport,
  evaluateAudit,
  loadAllowlist,
  validateAllowlistEntry,
} from '../audit-gate.mjs';

const ROOT = process.cwd();

function advisory(ghsa, severity, title = 'advisory') {
  return {
    source: 1,
    name: 'domutils',
    dependency: 'domutils',
    title,
    url: `https://github.com/advisories/${ghsa}`,
    severity,
    cwe: ['CWE-407'],
    range: '<=4.0.2',
  };
}

/** یک ردیف vulnerabilities هم‌شکل با خروجی واقعی npm (severity بسته = بیشینهٔ advisoryهایش). */
function vulnerablePackage(name, severity, advisories, viaStrings = []) {
  return {
    name,
    severity,
    isDirect: false,
    via: [...advisories, ...viaStrings],
    effects: [],
    range: '<=4.0.2',
    nodes: [`node_modules/${name}`],
    fixAvailable: false,
  };
}

function auditReport(vulnerabilities) {
  const counts = { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 };
  for (const v of Object.values(vulnerabilities)) {
    counts[v.severity] = (counts[v.severity] ?? 0) + 1;
    counts.total += 1;
  }
  return { auditReportVersion: 2, vulnerabilities, metadata: { vulnerabilities: counts } };
}

const chainEntries = [
  {
    advisory: 'GHSA-42h4-gpjh-8xhf',
    packages: ['domutils'],
    scope: 'dev-only',
    reason: 'زنجیرهٔ dev-only پکیج adapter-edge',
    expires: '2027-01-21',
  },
];

const devOnlyChain = auditReport({
  domutils: vulnerablePackage('domutils', 'high', [
    advisory('GHSA-42h4-gpjh-8xhf', 'high', 'deep nesting'),
  ]),
  htmlparser2: vulnerablePackage('htmlparser2', 'high', [], ['domutils']),
});

const cleanProd = auditReport({});

describe('Dependency audit gate with expiring dev-only allowlist (#13/#65/#266)', () => {
  it('extracts advisory ids from npm audit JSON and trusts the advisory’s own severity', () => {
    const findings = collectFindings(devOnlyChain);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      package: 'domutils',
      ghsa: 'GHSA-42H4-GPJH-8XHF',
      severity: 'high',
    });
    expect(findings[0].range).toBe('<=4.0.2');
  });

  it('passes when the only dev-inclusive advisories are allowlisted, dev-only, unexpired, and absent from production', () => {
    const res = evaluateAudit({
      prodReport: cleanProd,
      fullReport: devOnlyChain,
      allowlist: { entries: chainEntries, errors: [] },
      now: new Date('2026-12-23T00:00:00Z'),
    });
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.allowed).toEqual(['domutils GHSA-42H4-GPJH-8XHF (high) تا 2027-01-21']);
  });

  it('fails on any new dev advisory that is not allowlisted (no blanket dev exception)', () => {
    const withNewAdvisory = auditReport({
      domutils: vulnerablePackage('domutils', 'high', [
        advisory('GHSA-42h4-gpjh-8xhf', 'high', 'deep nesting'),
        advisory('GHSA-zzzz-0000-0001', 'low', 'brand new advisory'),
      ]),
    });
    const res = evaluateAudit({
      prodReport: cleanProd,
      fullReport: withNewAdvisory,
      allowlist: { entries: chainEntries, errors: [] },
      now: new Date('2026-12-23T00:00:00Z'),
    });
    expect(res.ok).toBe(false);
    expect(res.errors.join('\n')).toContain('GHSA-ZZZZ-0000-0001');
    expect(res.allowed).toHaveLength(1);
  });

  it('fails once the allowlist entry expires while the advisory is still present', () => {
    const res = evaluateAudit({
      prodReport: cleanProd,
      fullReport: devOnlyChain,
      allowlist: { entries: chainEntries, errors: [] },
      now: new Date('2027-01-22T00:00:00Z'),
    });
    expect(res.ok).toBe(false);
    expect(res.errors.join('\n')).toContain('2027-01-21 منقضی شده');
  });

  it('never accepts an allowlisted advisory that is reachable from production dependencies', () => {
    const prodWithChain = auditReport({
      domutils: vulnerablePackage('domutils', 'high', [
        advisory('GHSA-42h4-gpjh-8xhf', 'high', 'deep nesting'),
      ]),
    });
    const res = evaluateAudit({
      prodReport: prodWithChain,
      fullReport: prodWithChain,
      allowlist: { entries: chainEntries, errors: [] },
      now: new Date('2026-12-23T00:00:00Z'),
    });
    expect(res.ok).toBe(false);
    const joined = res.errors.join('\n');
    expect(joined).toContain('production advisory: domutils');
    expect(joined).toContain('استثنا شامل prod نمی‌شود');
  });

  it('rejects malformed allowlist rows: non-dev scope, missing reason, invalid expiry, bad advisory id', () => {
    expect(
      validateAllowlistEntry(
        {
          advisory: 'GHSA-42h4-gpjh-8xhf',
          packages: ['domutils'],
          scope: 'prod',
          reason: 'x',
          expires: '2027-01-21',
        },
        0,
      ),
    ).toContain('allowlist[0]: scope باید "dev-only" باشد (گیت prod هیچ استثنایی ندارد)');
    expect(
      validateAllowlistEntry(
        {
          advisory: 'GHSA-42h4-gpjh-8xhf',
          packages: ['domutils'],
          scope: 'dev-only',
          reason: '  ',
          expires: '2027-01-21',
        },
        1,
      ),
    ).toContain('allowlist[1]: reason اجباری است');
    expect(
      validateAllowlistEntry(
        {
          advisory: 'GHSA-42h4-gpjh-8xhf',
          packages: ['domutils'],
          scope: 'dev-only',
          reason: 'x',
          expires: 'next week',
        },
        2,
      ),
    ).toContain('allowlist[2]: expires باید تاریخ ISO (YYYY-MM-DD) باشد');
    expect(
      validateAllowlistEntry(
        {
          advisory: 'CVE-2026-0001',
          packages: ['domutils'],
          scope: 'dev-only',
          reason: 'x',
          expires: '2027-01-21',
        },
        3,
      ),
    ).toContain('allowlist[3]: advisory باید یک شناسهٔ GHSA باشد');
  });

  it('keeps the production gate strict: high/critical fail, moderate passes (unchanged #65)', () => {
    const high = checkProductionReport(
      auditReport({
        domutils: vulnerablePackage('domutils', 'high', [advisory('GHSA-42h4-gpjh-8xhf', 'high')]),
      }),
    );
    expect(high.errors).toHaveLength(1);
    expect(high.errors[0]).toContain('production advisory: domutils');

    const moderateOnly = checkProductionReport(
      auditReport({
        domutils: vulnerablePackage('domutils', 'moderate', [
          advisory('GHSA-qx47-vpjg-465w', 'moderate'),
        ]),
      }),
    );
    expect(moderateOnly.errors).toEqual([]);
  });

  it('ships a valid, dev-only, expiring allowlist and wires the gate into CI instead of a raw npm audit call', () => {
    const loaded = loadAllowlist();
    expect(loaded.errors).toEqual([]);
    expect(loaded.entries.length).toBeGreaterThan(0);
    for (const entry of loaded.entries) {
      expect(entry.advisory).toMatch(/^GHSA-[A-Z0-9-]+$/);
      expect(entry.packages.length).toBeGreaterThan(0);
      expect(entry.scope).toBe('dev-only');
      expect(entry.reason.trim().length).toBeGreaterThan(0);
      expect(entry.expires).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(entry.expires))).toBe(false);
    }

    const wf = readFileSync(join(ROOT, '.github/workflows/main.yml'), 'utf8');
    expect(wf).toContain('npm audit --omit=dev --audit-level=high');
    expect(wf).toContain('node scripts/audit-gate.mjs --mode full');
    expect(wf).not.toContain('node scripts/audit-gate.mjs --mode full || true');
    expect(wf).not.toContain('npm audit --audit-level=low || true');
  });

  it('warns (without failing) about stale allowlist rows so the chain cleanup is visible', () => {
    const res = evaluateAudit({
      prodReport: cleanProd,
      fullReport: auditReport({
        domutils: vulnerablePackage('domutils', 'high', [advisory('GHSA-42h4-gpjh-8xhf', 'high')]),
      }),
      allowlist: {
        entries: [
          ...chainEntries,
          {
            advisory: 'GHSA-9999-8888-7777',
            packages: ['domutils'],
            scope: 'dev-only',
            reason: 'stale',
            expires: '2027-01-21',
          },
        ],
        errors: [],
      },
      now: new Date('2026-12-23T00:00:00Z'),
    });
    expect(res.ok).toBe(true);
    expect(res.warnings.join('\n')).toContain('GHSA-9999-8888-7777');
  });
});
