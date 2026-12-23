import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  readWorkflowJobs,
  expandJobCheckNames,
  requiredCheckNames,
  buildProtectionPayload,
  missingContexts,
  PR_LABELS,
  PROTECTION_RULES,
} from '../apply-branch-protection.mjs';

// #80 — محافظت شاخه در مخزن ذخیره نمی‌شود، پس اسکریپت باید همان قواعد
// `docs/CODE-REVIEW.md` §۳ را تولید کند و با jobهای واقعی CI هم‌گام بماند.
// رگرسیون مهم (#80-followup): `contexts` باید «نام چک» (همان چیزی که GitHub در
// check-run نشان می‌دهد) باشد، نه «کلید job» در YAML. فرستادن کلید job یعنی
// GitHub هیچ‌وقت آن status check را سبز نمی‌بیند و همهٔ PRها برای همیشه قفل می‌شوند.
describe('branch protection automation (#80)', () => {
  const root = process.cwd();
  const jobs = readWorkflowJobs();
  const contexts = requiredCheckNames(jobs);

  // نام چک‌های واقعی `main.yml` — عیناً همان چیزی که در check-runهای گیت‌هاب
  // دیده می‌شود (jobهای ماتریسی بسط یافته، job شرطیِ tag کنار گذاشته).
  const EXPECTED = [
    'Lint (ESLint)',
    'Format (Prettier)',
    'Type-check',
    'Unit tests + coverage',
    'Unit tests (windows-latest)',
    'Unit tests (macos-15-intel)',
    'Vite 6 integration',
    'Vite 7 integration',
    'Performance benchmark (#84)',
    'Dependency audit (prod + dev) & Secret Scan',
    'Secret scan (Gitleaks)',
    'Dependency graph',
    'Package lint (publint)',
    'Build and package editor/browser tools (#51)',
    'Peer single instance (#46)',
    'Size budget',
    'Browser e2e (Chromium, Firefox, WebKit)',
    'Demo site build + smoke (#114)',
    'Template fixtures + e2e (#33)',
    'Build (Node 18.19)',
    'Build (Node 20)',
    'Build (Node 22)',
    'Declaration API contracts (#38/#56)',
  ];

  it('uses check-run names, not workflow job keys', () => {
    for (const key of ['lint', 'format', 'typecheck', 'unit', 'unit-os-matrix', 'build']) {
      expect(contexts, `context ${key} is a workflow job key, not a check name`).not.toContain(key);
    }
    expect(contexts).toContain('Lint (ESLint)');
    expect(contexts).toContain('Unit tests + coverage');
    expect(contexts).toContain('Dependency audit (prod + dev) & Secret Scan');
  });

  it('expands matrix jobs into the check names GitHub actually reports', () => {
    expect(contexts).toContain('Unit tests (windows-latest)');
    expect(contexts).toContain('Unit tests (macos-15-intel)');
    expect(contexts).toContain('Vite 6 integration');
    expect(contexts).toContain('Vite 7 integration');
    expect(contexts).toContain('Build (Node 18.19)');
    expect(contexts).toContain('Build (Node 20)');
    expect(contexts).toContain('Build (Node 22)');
  });

  it('derives the full required list from the real workflow jobs', () => {
    expect(contexts).toEqual(EXPECTED);
    expect(contexts.length).toBeGreaterThan(20);
  });

  it('never emits an unresolved matrix template', () => {
    for (const context of contexts) expect(context).not.toContain('${{');
    expect(() => buildProtectionPayload(['lint'])).toThrow(/check-run names/);
    expect(() => buildProtectionPayload(['Vite ${{ matrix.vite }} integration'])).toThrow(
      /check-run names/,
    );
  });

  it('expands only matrix keys the referenced job actually declares', () => {
    const job = { key: 'demo', name: 'Demo ${{ matrix.flavor }}', matrix: {} };
    expect(expandJobCheckNames(job)).toEqual(['Demo ${{ matrix.flavor }}']);
  });

  it('marks tag-only jobs as conditional so they are never required on PRs', () => {
    const release = readWorkflowJobs().find((j) => j.key === 'release');
    expect(release?.conditional).toBe(true);
    expect(release?.name).toBe('Attach bundles to release');
    expect(contexts).not.toContain('Attach bundles to release');
  });

  it('builds a payload matching the review standard rules (hard profile)', () => {
    const payload = buildProtectionPayload(['Lint (ESLint)', 'Unit tests + coverage']);
    expect(payload.required_status_checks).toEqual({
      strict: true,
      contexts: ['Lint (ESLint)', 'Unit tests + coverage'],
    });
    expect(payload.enforce_admins).toBe(true);
    expect(payload.required_pull_request_reviews).toMatchObject({
      dismiss_stale_reviews: true,
      require_code_owner_reviews: false,
      required_approving_review_count: 0,
      require_last_push_approval: false,
    });
    expect(payload.required_linear_history).toBe(true);
    expect(payload.allow_force_pushes).toBe(false);
    expect(payload.allow_deletions).toBe(false);
    expect(payload.block_creations).toBe(false);
    expect(payload.required_conversation_resolution).toBe(true);
    expect(payload.restrictions).toBeNull();
    expect(PROTECTION_RULES.enforce_admins).toBe(true);
  });

  it('blocks apply when a context is absent from the real check runs', () => {
    expect(missingContexts(['a', 'b'], ['a', 'b', 'c'])).toEqual([]);
    expect(missingContexts(['Lint (ESLint)', 'Unit tests + coverage'], ['Lint (ESLint)'])).toEqual([
      'Unit tests + coverage',
    ]);
  });

  it('defines the PR labels the review standard refers to', () => {
    const names = PR_LABELS.map((l) => l.name);
    for (const label of ['review:security', 'review:2', 'needs-changeset', 'hotfix']) {
      expect(names).toContain(label);
    }
  });

  it('is documented in MANUAL-STEPS next to the manual checklist', () => {
    const manual = readFileSync(join(root, 'docs', 'MANUAL-STEPS.md'), 'utf8');
    expect(manual).toContain('apply-branch-protection.mjs');
  });
});
