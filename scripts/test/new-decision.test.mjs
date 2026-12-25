// DX item 12 — DEC scaffold (scripts/new-decision.mjs): next free number,
// MADR file + PROGRESS bullet + regenerated index, and clear failures.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  createDecision,
  decisionNumbers,
  nextDecisionNumber,
  parseDecisionArgs,
} from '../new-decision.mjs';

const tempRoots = [];

function makeRoot({ numbers = [], progress = '# Progress\n' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'zenith-new-decision-'));
  tempRoots.push(dir);
  const decDir = join(dir, 'docs', 'decisions');
  mkdirSync(decDir, { recursive: true });
  for (const n of numbers) {
    const id = `DEC-${String(n).padStart(3, '0')}`;
    writeFileSync(
      join(decDir, `${id}-existing.md`),
      `# ${id}: Existing decision\n\n## زمینه\n\nx\n`,
      'utf8',
    );
  }
  const progressDir = join(dir, 'docs', 'progress');
  mkdirSync(progressDir, { recursive: true });
  writeFileSync(join(progressDir, 'PROGRESS.md'), progress, 'utf8');
  return { dir, decDir, progressFile: join(progressDir, 'PROGRESS.md') };
}

afterEach(() => {
  for (const dir of tempRoots.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('new-decision scaffold (DX item 12)', () => {
  it('decisionNumbers lists sorted numbers and nextDecisionNumber rejects gaps/duplicates', () => {
    const empty = makeRoot();
    expect(decisionNumbers(empty.decDir)).toEqual([]);
    expect(nextDecisionNumber(empty.decDir)).toBe(1);

    const contiguous = makeRoot({ numbers: [1, 2] });
    expect(decisionNumbers(contiguous.decDir)).toEqual([1, 2]);
    expect(nextDecisionNumber(contiguous.decDir)).toBe(3);

    const gap = makeRoot({ numbers: [1, 3] });
    expect(() => nextDecisionNumber(gap.decDir)).toThrow(/پیوسته/);

    const duplicate = makeRoot({ numbers: [1, 2] });
    writeFileSync(join(duplicate.decDir, 'DEC-002-other.md'), '# DEC-002: Other\n', 'utf8');
    expect(() => nextDecisionNumber(duplicate.decDir)).toThrow(/تکراری/);
  });

  it('parseDecisionArgs reads positional title and flags (both forms)', () => {
    expect(
      parseDecisionArgs([
        'Core',
        'title',
        '--slug',
        'core-subpath',
        '--related',
        '#142',
        '--date',
        '2026-12-25',
        '--summary',
        'خلاصه',
        '--status',
        'پیشنهادی',
      ]),
    ).toEqual({
      title: 'Core title',
      slug: 'core-subpath',
      related: '#142',
      date: '2026-12-25',
      summary: 'خلاصه',
      status: 'پیشنهادی',
      rootDir: process.cwd(),
    });

    const parsed = parseDecisionArgs([
      '--title=With Equals',
      '--slug=with-equals',
      '--related=#1',
      '--date=2026-01-02',
      '--summary=sum',
      '--status=accepted',
      '--root=.',
    ]);
    expect(parsed.title).toBe('With Equals');
    expect(parsed.slug).toBe('with-equals');
    expect(parsed.related).toBe('#1');
    expect(parsed.date).toBe('2026-01-02');
    expect(parsed.summary).toBe('sum');
    expect(parsed.status).toBe('accepted');
  });

  it('creates a MADR file with the next number, appends PROGRESS and regenerates the index', () => {
    const { dir, decDir, progressFile } = makeRoot({
      numbers: [1, 2],
      progress: '# Progress\n\n- **DEC-002 (old)**: old\n\n',
    });

    const created = createDecision({
      rootDir: dir,
      title: 'Subpath decision',
      slug: 'subpath-decision',
      related: '#142',
      date: '2026-12-25',
      summary: 'خلاصهٔ تصمیم',
    });
    expect(created.number).toBe(3);
    expect(created.id).toBe('DEC-003');
    expect(created.file).toBe('DEC-003-subpath-decision.md');
    expect(existsSync(created.filePath)).toBe(true);

    const text = readFileSync(created.filePath, 'utf8');
    expect(text).toMatch(/^# DEC-003: Subpath decision$/m);
    expect(text).toContain('- **وضعیت:** پذیرفته‌شده');
    expect(text).toContain('- **تاریخ:** 2026-12-25');
    expect(text).toContain('- **مرتبط:** #142');
    expect(text).toContain('## زمینه');
    expect(text).toContain('## گزینه‌ها');
    expect(text).toContain('## تصمیم و دلیل');
    expect(text).toContain('## پیامدها');

    const progress = readFileSync(progressFile, 'utf8');
    expect(progress).toContain('- **DEC-003 (Subpath decision)**: خلاصهٔ تصمیم');
    expect(progress).toMatch(/- \*\*DEC-002 \(old\)\*\*: old\n\n- \*\*DEC-003/);

    const index = readFileSync(join(decDir, 'README.md'), 'utf8');
    expect(index).toContain('`DEC-003-subpath-decision.md`');
    expect(index).toContain('آخرین شماره: **DEC-003**');
    expect(index).toContain('تعداد تصمیم‌ها: **3**');

    // The next call picks DEC-004 and updates the index again.
    const second = createDecision({
      rootDir: dir,
      title: 'Next decision',
      slug: 'next-decision',
      date: '2026-12-26',
    });
    expect(second.id).toBe('DEC-004');
    expect(readFileSync(join(decDir, 'README.md'), 'utf8')).toContain('آخرین شماره: **DEC-004**');
  });

  it('defaults date to today and status to accepted; summary falls back to title', () => {
    const { dir, progressFile } = makeRoot();
    const created = createDecision({
      rootDir: dir,
      title: 'Default fields',
      slug: 'default-fields',
    });
    expect(created.status).toBe('پذیرفته‌شده');
    expect(created.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(readFileSync(progressFile, 'utf8')).toContain(
      '- **DEC-001 (Default fields)**: Default fields',
    );
    const text = readFileSync(created.filePath, 'utf8');
    expect(text).not.toContain('- **مرتبط:**');
  });

  it('fails clearly for invalid slug, existing file, duplicate number and missing PROGRESS', () => {
    const { dir, decDir } = makeRoot({ numbers: [1] });
    expect(() => createDecision({ rootDir: dir, title: 'Bad', slug: 'Bad Slug' })).toThrow(
      /اسلاگ نامعتبر/,
    );
    expect(() => createDecision({ rootDir: dir, title: '', slug: 'ok' })).toThrow(/عنوان/);
    expect(() =>
      createDecision({ rootDir: dir, title: 'Bad date', slug: 'ok', date: '25/12/2026' }),
    ).toThrow(/تاریخ نامعتبر/);

    // Forced existing file (same number + slug).
    expect(() =>
      createDecision({ rootDir: dir, title: 'Collision', slug: 'existing', number: 1 }),
    ).toThrow(/از قبل وجود دارد/);
    // Duplicate number with a different slug.
    expect(() =>
      createDecision({ rootDir: dir, title: 'Duplicate', slug: 'other', number: 1 }),
    ).toThrow(/قبلاً استفاده شده/);

    // Missing PROGRESS.md.
    const broken = mkdtempSync(join(tmpdir(), 'zenith-new-decision-broken-'));
    tempRoots.push(broken);
    mkdirSync(join(broken, 'docs', 'decisions'), { recursive: true });
    expect(() =>
      createDecision({ rootDir: broken, title: 'No progress', slug: 'no-progress' }),
    ).toThrow(/PROGRESS\.md/);
    expect(existsSync(join(decDir, 'DEC-002-no-progress.md'))).toBe(false);
  });
});
