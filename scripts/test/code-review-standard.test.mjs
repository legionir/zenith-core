import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// DEC-042 — استاندارد و فرایند بازبینی کد. سند مرجع نباید یتیم یا ناقص شود.
describe('Code review standard & process (DEC-042)', () => {
  const root = process.cwd();
  const docPath = join(root, 'docs', 'CODE-REVIEW.md');
  const doc = readFileSync(docPath, 'utf8');

  it('docs/CODE-REVIEW.md exists and has the core sections', () => {
    expect(existsSync(docPath)).toBe(true);
    for (const heading of [
      '## ۱. اصول',
      '## ۲. دامنه و اندازهٔ PR',
      '## ۳. نقش‌ها و تعداد تأییدیه',
      '## ۴. مسیرهای حساس (بازبینی اجباری امنیتی)',
      '## ۵. چک‌لیست بازبین (به ترتیب اولویت)',
      '## ۶. برچسب‌ها و قالب کامنت بازبینی',
      '## ۷. فرایند گام‌به‌گام',
      '## ۸. زمان‌بندی و SLA',
      '## ۹. خودارزیابی و سنجه‌ها',
      '## ۱۲. استثناها',
    ]) {
      expect(doc, heading).toContain(heading);
    }
  });

  it('pins the severity labels and the minimum-approval matrix', () => {
    for (const token of ['🔴', '🟡', '💭', 'security-reviewers', 'Squash merge']) {
      expect(doc).toContain(token);
    }
    expect(doc).toContain('Author هرگز PR خودش را تأیید نمی‌کند');
    expect(doc).toContain('Dismiss stale');
  });

  it('is linked from CONTRIBUTING.md and the PR template, and the DEC exists', () => {
    expect(readFileSync(join(root, 'CONTRIBUTING.md'), 'utf8')).toContain('docs/CODE-REVIEW.md');
    expect(readFileSync(join(root, '.github', 'PULL_REQUEST_TEMPLATE.md'), 'utf8')).toContain(
      'docs/CODE-REVIEW.md',
    );
    const dec = join(root, 'docs', 'decisions', 'DEC-042-code-review-standard.md');
    expect(existsSync(dec), dec).toBe(true);
    expect(readFileSync(dec, 'utf8')).toMatch(/^# DEC-042: /m);
  });

  it('does not duplicate the API-conventions checklist; it references it', () => {
    expect(doc).toContain('docs/API-CONVENTIONS.md');
    expect(doc).toContain('docs/ARCHITECTURE-LAYERS.md');
  });
});
