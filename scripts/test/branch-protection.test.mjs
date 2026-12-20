import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  readWorkflowJobs,
  buildProtectionPayload,
  PR_LABELS,
} from '../apply-branch-protection.mjs';

// #80 — محافظت شاخه در مخزن ذخیره نمی‌شود، پس اسکریپت باید همان قواعد
// `docs/CODE-REVIEW.md` §۳ را تولید کند و با jobهای واقعی CI هم‌گام بماند.
describe('branch protection automation (#80)', () => {
  const root = process.cwd();

  it('derives required checks from the real workflow jobs', () => {
    const jobs = readWorkflowJobs();
    expect(jobs.length).toBeGreaterThan(10);
    const names = jobs.map((j) => j.name);
    for (const required of ['lint', 'format', 'typecheck', 'unit', 'build']) {
      expect(names).toContain(required);
    }
  });

  it('marks tag-only jobs as conditional so they are never required on PRs', () => {
    const release = readWorkflowJobs().find((j) => j.name === 'release');
    expect(release?.conditional).toBe(true);
  });

  it('builds a payload matching the review standard rules', () => {
    const payload = buildProtectionPayload(['lint', 'unit']);
    expect(payload.required_status_checks).toEqual({ strict: true, contexts: ['lint', 'unit'] });
    expect(payload.required_pull_request_reviews).toMatchObject({
      dismiss_stale_reviews: true,
      require_code_owner_reviews: true,
      required_approving_review_count: 1,
      require_last_push_approval: true,
    });
    expect(payload.required_linear_history).toBe(true);
    expect(payload.allow_force_pushes).toBe(false);
    expect(payload.required_conversation_resolution).toBe(true);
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
