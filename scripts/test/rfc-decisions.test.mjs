import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { generateDecIndex } from '../generate-dec-index.mjs';

// #175 (RFC): هر ۸ تصمیم باز NEW-PACKAGES-SPEC باید ADR داشته باشد
// (تصمیم، دلیل، پیامد) + لینک issueهای تحت‌تأثیر، و SPEC با تصمیم‌ها همگام شود.
// AGENT-INSTRUCTIONS §4: ADRها در docs/decisions/ (DEC-NNN) — بدنۀ issue «docs/adr/»
// نوشته بود؛ دستورالعمل (مقدم بر issue، §1 بندر امنیتی) و رویهٔ موجود مخزن مقدم است.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEC = join(ROOT, 'docs', 'decisions');
const spec = readFileSync(join(ROOT, 'docs/reports/NEW-PACKAGES-SPEC.md'), 'utf8');

const RFC_DECISIONS = [
  'DEC-020-error-code-space.md',
  'DEC-021-readable-shared.md',
  'DEC-022-adapter-edge-deferred.md',
  'DEC-023-ui-component-order.md',
  'DEC-024-charts-icons-community.md',
  'DEC-025-runtime-core-split-parity.md',
  'DEC-026-lockstep-150-removal-200.md',
  'DEC-027-node-floor-dual-format.md',
];

describe('RFC #175 — eight open design decisions are closed with ADRs', () => {
  it.each(RFC_DECISIONS)('%s exists with MADR sections and issue links', (file) => {
    const path = join(DEC, file);
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/پذیرفته/);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    // «لینک به issueهای تحت‌تأثیر» — حداقل یک شمارهٔ issue
    expect(text).toMatch(/#\d{2,3}/);
  });

  it('DEC numbering has no duplicates, is contiguous 1..max and reaches 044 (max derived from disk)', () => {
    const files = readdirSync(DEC).filter((f) => /^DEC-\d{3}-/.test(f));
    const nums = files.map((f) => parseInt(f.slice(4, 7), 10));
    expect(new Set(nums).size).toBe(nums.length);
    // DX item 12: max is derived from the files on disk (no manual ceiling to bump
    // for every new DEC); contiguity 1..max and the >= 044 floor remain enforced.
    const max = Math.max(...nums);
    expect(max).toBeGreaterThanOrEqual(44);
    // پوشه باید دقیقاً از ۱ تا max پیوسته باشد (شمارهٔ جاافتاده = تصمیم گم‌شده).
    expect(nums.sort((a, b) => a - b)).toEqual(Array.from({ length: max }, (_, i) => i + 1));
  });

  it('DEC-062 records single-run CI triggers and the flake fixes (Windows/macOS/Firefox)', () => {
    const path = join(DEC, 'DEC-062-ci-single-run-and-flaky-tests.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('removeDirectory');
    expect(text).toContain('90_000');
    expect(text).toContain('page.evaluate');
    expect(text).toContain('expect.poll');

    // Trigger guard: feature-branch pushes must not run CI a second time beside the PR.
    const wf = readFileSync(join(ROOT, '.github/workflows/main.yml'), 'utf8');
    const trigger = wf.slice(wf.indexOf('\non:'), wf.indexOf('\nconcurrency:'));
    expect(trigger).toContain("branches: ['main']");
    expect(trigger).not.toContain("branches: ['**']");
    expect(trigger).toContain("tags: ['v*']");
    expect(trigger).toContain('pull_request:');
    expect(trigger).toContain('workflow_dispatch:');
    const ciDocs = readFileSync(join(ROOT, '.github/CI.md'), 'utf8');
    expect(ciDocs).toContain('| Push to `main`');
    expect(ciDocs).not.toContain('| Push to any branch');
  });

  it('DEC-063 records the @zenith/data-table/core public subpath and pure shared helpers', () => {
    const path = join(DEC, 'DEC-063-data-table-core-subpath.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('@zenith/data-table/core');
    expect(text).toContain('core.ts');
    expect(text).toContain('compareValues');
    expect(text).toContain('PUBLIC_SUBPATHS');
    expect(text).toContain('4 KB');
    expect(text).toContain('sanitizeState');
    expect(text).toContain('demos/warehouse/src/logic.js');
  });

  it('DEC-064 records the DEC scaffold and derived decision-number ceiling', () => {
    const path = join(DEC, 'DEC-064-dec-scaffold-auto-max.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('scripts/new-decision.mjs');
    expect(text).toContain('new:decision');
    expect(text).toContain('createDecision');
    expect(text).toContain('parseDecisionArgs');
    expect(text).toContain('nextDecisionNumber');
    expect(text).toContain('rfc-decisions.test.mjs');
    expect(text).toContain('generate-dec-index.mjs');
  });

  it('DEC-061 records the full-demo axe gate, importmap closure and build guide', () => {
    const path = join(DEC, 'DEC-061-axe-all-demos-importmap-closure-build-guide.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('e2e/axe.spec.ts');
    expect(text).toContain('e2e/SCENARIOS.md');
    expect(text).toContain('checkSourceImportClosure');
    expect(text).toContain('checkImportClosure');
    expect(text).toContain('completeImportMap');
    expect(text).toContain('PAGES');
    expect(text).toContain('npm run build');
  });

  it('DEC-060 records the internationalized component a11y audit', () => {
    const path = join(DEC, 'DEC-060-intl-a11y-component-labels.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('dismissLabel');
    expect(text).toContain('CrudLabels');
    expect(text).toContain('previousMonthLabel');
    expect(text).toContain('label-in-name');
  });

  it('DEC-059 records computed ownership and the flag override pattern', () => {
    const path = join(DEC, 'DEC-059-computed-ownership-and-flag-override-pattern.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('owner: null');
    expect(text).toContain('createOwner');
    expect(text).toContain('warnOnce');
    expect(text).toContain('untrack');
    expect(text).toContain('flushSync');
  });

  it('DEC-058 records the console-URL, e2e-server path and build-cwd fixes', () => {
    const path = join(DEC, 'DEC-058-dx-console-url-e2e-server-build-cwd.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('formatConsoleError');
    expect(text).toContain('isWithinRoot');
    expect(text).toContain('REPO_ROOT');
    expect(text).toContain('#33');
  });

  it('DEC-057 records the clinic and warehouse demo decision', () => {
    const path = join(DEC, 'DEC-057-clinic-warehouse-demos.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('demos/clinic');
    expect(text).toContain('demos/warehouse');
    expect(text).toContain('@zenith/data-table');
    expect(text).toContain('zen-date-picker');
    expect(text).toContain('#114');
    expect(text).toContain('#66');
    expect(text).toContain('#180');
  });

  it('DEC-056 records the source demo importmap closure decision', () => {
    const path = join(DEC, 'DEC-056-source-demo-importmap-closure.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('checkSourceImportClosure');
    expect(text).toContain('@zenith/state/internal');
    expect(text).toContain('#114');
  });

  it('DEC-055 records the helpdesk demo decision (mock API demo-only, no publish)', () => {
    const path = join(DEC, 'DEC-055-helpdesk-demo-with-mock-api.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    // API ماک فقط دمو است و هیچ publish واقعی انجام نشده (#66/#180).
    expect(text).toContain('@zenith/mock');
    expect(text).toContain('demos/helpdesk');
    expect(text).toContain('#114');
    expect(text).toContain('#66');
    expect(text).toContain('#180');
  });

  it('DEC-050: CI concurrency never cancels a run (a cancelled check blocks merge)', () => {
    const wf = readFileSync(join(ROOT, '.github/workflows/main.yml'), 'utf8');
    const block = wf.slice(wf.indexOf('concurrency:'));
    const concurrency = block.slice(0, block.indexOf('permissions:'));
    expect(concurrency).toContain('cancel-in-progress: false');
    expect(concurrency).not.toContain('cancel-in-progress: true');
    // نگهبان قدیمی به شاخه‌ای اشاره داشت که دیگر پیش‌فرض نیست.
    expect(concurrency).not.toContain('refs/heads/v104');
  });

  it('DEC-040 distinguishes secure development tools from the unchanged library floor', () => {
    const text = readFileSync(join(DEC, 'DEC-040-secure-development-toolchain.md'), 'utf8');
    expect(text).toContain('22.12');
    expect(text).toContain('>=18.19');
    expect(text).toContain('#13');
    expect(text).toContain('#110');
    expect(text).toContain('^6.4.4 || ^7.3.7');
    expect(text).toContain('--audit-level=low');
  });

  it('DEC-041 records the subpath-per-environment rule and pins the no-conditions gate', () => {
    const path = join(DEC, 'DEC-041-subpath-per-environment-no-export-conditions.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('#57');
    // قانون اصلی باید در متن تصمیم باشد (نه فقط در کد).
    expect(text).toContain('export-conditions.test.mjs');
    expect(text).toContain('PUBLIC_SUBPATHS');
    expect(text).toContain('__ZENITH_DEV__');
  });
  it('DEC-039 records the benchmark methodology, the gate policy and its honest limits', () => {
    const path = join(DEC, 'DEC-039-benchmark-methodology-and-reproducibility-gate.md');
    expect(existsSync(path), path).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^# DEC-\d+: /m);
    expect(text).toMatch(/## زمینه/);
    expect(text).toMatch(/## گزینه‌ها/);
    expect(text).toMatch(/## تصمیم و دلیل/);
    expect(text).toMatch(/## پیامدها/);
    expect(text).toContain('#86');
    // سیاست‌های کلیدی باید در متن تصمیم باشند (نه فقط در کد).
    expect(text).toContain('GATE_LIMIT_PCT');
    expect(text).toContain('reactive.harness.ceiling');
    expect(text).toContain('solid-js/dist/solid.js');
    expect(text).toContain('--expose-gc');
    expect(text).toContain('jsdom');
    expect(text).toContain('budgets.json');
  });

  it('DEC-035 exists exactly once and the two later decisions are real files', () => {
    const files = readdirSync(DEC).filter((f) => f.startsWith('DEC-035'));
    expect(files).toEqual(['DEC-035-unique-public-export-names.md']);
    expect(existsSync(join(DEC, 'DEC-036-options-object-signatures.md')), 'DEC-036').toBe(true);
    expect(
      existsSync(join(DEC, 'DEC-037-public-subpath-table-and-global-reset-placement.md')),
      'DEC-037',
    ).toBe(true);
  });

  it('docs/decisions/README.md (DEC index) lists every decision — drift fails CI', () => {
    const { rows, stale } = generateDecIndex({ checkOnly: true });
    expect(stale).toBe(false);
    expect(rows.length).toBeGreaterThanOrEqual(43);
    const index = readFileSync(join(DEC, 'README.md'), 'utf8');
    for (const row of rows) {
      expect(index).toContain(`[\`${row.file}\`](./${row.file})`);
    }
    expect(index).toContain('DEC-037');
    expect(index).toContain('DEC-038');
    expect(index).toContain('DEC-039');
    expect(index).toContain('DEC-040');
    expect(index).toContain('DEC-041');
    expect(index).toContain('DEC-042');
    expect(index).toContain('DEC-043');
  });

  it('DEC-036 appendix records the two owner-approved placements and links DEC-037', () => {
    const text = readFileSync(join(DEC, 'DEC-036-options-object-signatures.md'), 'utf8');
    expect(text).toContain('DEC-037');
    expect(text).toMatch(/۴KB|4KB/);
    expect(text).toContain('onGlobalReset');
  });

  it('error-space ADR formalizes ZEN-DEPR registry (DEC-019) and hands ranges to #171', () => {
    const text = readFileSync(join(DEC, 'DEC-020-error-code-space.md'), 'utf8');
    expect(text).toContain('ZEN-DEPR');
    expect(text).toContain('DEC-019');
    expect(text).toContain('#171');
  });

  it('Readable ADR builds on the Symbol.for brand (DEC-009) and mandates a type test', () => {
    const text = readFileSync(join(DEC, 'DEC-021-readable-shared.md'), 'utf8');
    expect(text).toContain('DEC-009');
    expect(text).toContain('Symbol.for');
    expect(text).toMatch(/expectTypeOf|tsd|تست نوع/);
    expect(text).toContain('#141');
  });

  it('adapter-edge ADR applies the spec contingency: deferred until ssr DOM-impl abstraction (#92)', () => {
    const text = readFileSync(join(DEC, 'DEC-022-adapter-edge-deferred.md'), 'utf8');
    expect(text).toContain('linkedom');
    expect(text).toMatch(/AsyncLocalStorage|async_hooks/);
    expect(text).toMatch(/به تعویق|موکول|deferred/);
    expect(text).toContain('#92');
  });

  it('runtime-core ADR requires parity tests before any move (#148)', () => {
    const text = readFileSync(join(DEC, 'DEC-025-runtime-core-split-parity.md'), 'utf8');
    expect(text).toMatch(/parity|برابری/);
    expect(text).toContain('#148');
  });

  it('node-floor ADR keeps engines ≥18.19 from #14/DEC-007 (no bump to 20)', () => {
    const text = readFileSync(join(DEC, 'DEC-027-node-floor-dual-format.md'), 'utf8');
    expect(text).toContain('18.19');
    expect(text).toContain('DEC-007');
    expect(text).toMatch(/ESM/);
  });

  it('NEW-PACKAGES-SPEC risk list is annotated with the closing ADR for each item', () => {
    const start = spec.indexOf('### ریسک‌ها و تصمیم‌های باز');
    expect(start).toBeGreaterThan(-1);
    let body = spec.slice(start);
    const rest = body.indexOf('\n---');
    if (rest >= 0) body = body.slice(0, rest);
    for (const n of ['020', '021', '022', '023', '024', '025', '026', '027']) {
      expect(body, `DEC-${n} referenced in spec risk list`).toContain(`DEC-${n}`);
    }
  });

  it('ARCHITECTURE.md links the new RFC ADRs', () => {
    const arch = readFileSync(join(ROOT, 'ARCHITECTURE.md'), 'utf8');
    expect(arch).toMatch(/DEC-02[0-7]/);
  });
});
