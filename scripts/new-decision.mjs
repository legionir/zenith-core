#!/usr/bin/env node
// DX item 12 — Scaffold a new architecture decision record (docs/decisions/DEC-NNN-<slug>.md).
//
// Creates the MADR file with the next free DEC number, appends the PROGRESS.md
// bullet and regenerates docs/decisions/README.md, so authors never edit the
// test ceiling / index by hand.
//
// Usage:
//   npm run new:decision -- "<title>" --slug <kebab-slug> [--related "#123"] [--date YYYY-MM-DD]
//                          [--summary "..."] [--status "پذیرفته‌شده"]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateDecIndex } from './generate-dec-index.mjs';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DECISION_FILE_RE = /^DEC-(\d{3})-.+\.md$/;
export const DEFAULT_DECISION_STATUS = 'پذیرفته‌شده';

/** Sorted DEC numbers currently on disk (one per DEC-NNN-*.md file). */
export function decisionNumbers(decDir) {
  return readdirSync(decDir)
    .filter((file) => DECISION_FILE_RE.test(file))
    .map((file) => Number(file.slice(4, 7)))
    .sort((a, b) => a - b);
}

/**
 * Next free number. Fails loudly when numbers are duplicated or not contiguous
 * from 1 — a gap means a decision file was lost or misnamed.
 */
export function nextDecisionNumber(decDir) {
  const numbers = decisionNumbers(decDir);
  if (new Set(numbers).size !== numbers.length) {
    throw new Error(`شمارهٔ DEC تکراری در پوشهٔ تصمیم‌ها وجود دارد: ${decDir}`);
  }
  for (let i = 0; i < numbers.length; i += 1) {
    if (numbers[i] !== i + 1) {
      throw new Error(
        `شماره‌های DEC پیوسته نیستند: انتظار DEC-${String(i + 1).padStart(3, '0')} بود، ${decDir} دارد DEC-${String(numbers[i]).padStart(3, '0')}`,
      );
    }
  }
  return numbers.length === 0 ? 1 : numbers[numbers.length - 1] + 1;
}

/** Parse CLI arguments for the scaffold. */
export function parseDecisionArgs(argv) {
  let title = '';
  const positional = [];
  let slug = '';
  let related = '';
  let date = '';
  let summary = '';
  let status = '';
  let rootDir = process.cwd();

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--title' || arg === '-t') title = argv[++i] ?? '';
    else if (arg.startsWith('--title=')) title = arg.slice('--title='.length);
    else if (arg === '--slug' || arg === '-s') slug = argv[++i] ?? '';
    else if (arg.startsWith('--slug=')) slug = arg.slice('--slug='.length);
    else if (arg === '--related' || arg === '-r') related = argv[++i] ?? '';
    else if (arg.startsWith('--related=')) related = arg.slice('--related='.length);
    else if (arg === '--date') date = argv[++i] ?? '';
    else if (arg.startsWith('--date=')) date = arg.slice('--date='.length);
    else if (arg === '--summary') summary = argv[++i] ?? '';
    else if (arg.startsWith('--summary=')) summary = arg.slice('--summary='.length);
    else if (arg === '--status') status = argv[++i] ?? '';
    else if (arg.startsWith('--status=')) status = arg.slice('--status='.length);
    else if (arg === '--root') rootDir = resolve(argv[++i] ?? '.');
    else if (arg.startsWith('--root=')) rootDir = resolve(arg.slice('--root='.length));
    else if (!arg.startsWith('-')) positional.push(arg);
  }
  if (!title) title = positional.join(' ');

  return { title, slug, related, date, summary, status, rootDir };
}

/**
 * Create a decision file, append its PROGRESS.md bullet and regenerate the DEC
 * index. Returns the paths and the assigned number.
 */
export function createDecision(rawOptions = {}) {
  const {
    rootDir = process.cwd(),
    title: rawTitle,
    slug,
    related = '',
    date,
    summary,
    status = DEFAULT_DECISION_STATUS,
    number: requestedNumber,
  } = rawOptions;

  const title = String(rawTitle ?? '').trim();
  if (!title) {
    throw new Error('عنوان تصمیم الزامی است: npm run new:decision -- "<title>" --slug <slug>');
  }
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) {
    throw new Error(
      `اسلاگ نامعتبر "${String(slug ?? '')}" — فقط حروف کوچک لاتین، رقم و خط تیره (kebab-case).`,
    );
  }

  const resolvedRoot = resolve(rootDir);
  const decDir = join(resolvedRoot, 'docs', 'decisions');
  if (!existsSync(decDir)) {
    throw new Error(`پوشهٔ تصمیم‌ها پیدا نشد: ${decDir}`);
  }
  const progressFile = join(resolvedRoot, 'docs', 'progress', 'PROGRESS.md');
  if (!existsSync(progressFile)) {
    throw new Error(
      `فایل docs/progress/PROGRESS.md پیدا نشد — بند تصمیم باید در آن ثبت شود: ${progressFile}`,
    );
  }

  let number;
  if (requestedNumber === undefined) {
    number = nextDecisionNumber(decDir);
  } else {
    number = requestedNumber;
    if (!Number.isInteger(number) || number < 1) {
      throw new Error(`شمارهٔ تصمیم نامعتبر است: ${String(number)}`);
    }
  }
  const id = `DEC-${String(number).padStart(3, '0')}`;
  const file = `${id}-${slug}.md`;
  const filePath = join(decDir, file);
  if (existsSync(filePath)) {
    throw new Error(`فایل تصمیم از قبل وجود دارد: ${filePath}`);
  }
  if (decisionNumbers(decDir).includes(number)) {
    throw new Error(`شمارهٔ ${id} قبلاً استفاده شده است.`);
  }

  const resolvedDate = date || new Date().toISOString().slice(0, 10);
  if (!DATE_RE.test(resolvedDate)) {
    throw new Error(`تاریخ نامعتبر "${resolvedDate}" — قالب YYYY-MM-DD لازم است.`);
  }
  const resolvedStatus = String(status || DEFAULT_DECISION_STATUS).trim();
  const relatedLine = String(related ?? '').trim();
  const resolvedSummary = String(summary ?? '').trim() || title;

  const lines = [
    `# ${id}: ${title}`,
    '',
    `- **وضعیت:** ${resolvedStatus}`,
    `- **تاریخ:** ${resolvedDate}`,
    ...(relatedLine ? [`- **مرتبط:** ${relatedLine}`] : []),
    '',
    '## زمینه',
    '',
    'زمینه و مسئله‌ای که این تصمیم را لازم کرد.',
    '',
    '## گزینه‌ها',
    '',
    '- **گزینهٔ الف** — توضیح.',
    '- **گزینهٔ ب** — توضیح.',
    '',
    '## تصمیم و دلیل',
    '',
    'تصمیم و دلیل انتخاب آن.',
    '',
    '## پیامدها',
    '',
    '- پیامدها و بدهی‌های ثبت‌شده.',
    '',
  ];
  writeFileSync(filePath, lines.join('\n'), 'utf8');

  const progress = readFileSync(progressFile, 'utf8');
  const prefix = progress.endsWith('\n\n') ? '' : progress.endsWith('\n') ? '\n' : '\n\n';
  const bullet = `- **${id} (${title})**: ${resolvedSummary}`;
  writeFileSync(progressFile, `${progress}${prefix}${bullet}\n`, 'utf8');

  const indexFile = join(decDir, 'README.md');
  generateDecIndex({ decDir, indexFile });

  return {
    number,
    id,
    file,
    filePath,
    title,
    date: resolvedDate,
    status: resolvedStatus,
    related: relatedLine,
    summary: resolvedSummary,
    progressFile,
    indexFile,
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const { title, slug, related, date, summary, status, rootDir } = parseDecisionArgs(
    process.argv.slice(2),
  );
  const created = createDecision({ rootDir, title, slug, related, date, summary, status });
  console.log(`✅ ${created.file} ساخته شد، بند PROGRESS اضافه شد و فهرست DEC بازتولید شد.`);
}
