#!/usr/bin/env node
/**
 * #80 — اعمال Branch Protection و برچسب‌های PR روی GitHub با `gh api`.
 *
 * چرا اسکریپت و نه کلیک دستی؟ تنظیمات محافظت شاخه در مخزن ذخیره نمی‌شوند، پس
 * هیچ تستی نمی‌تواند نبودشان را بگیرد و هر بازسازی مخزن دوباره دستی می‌خواهد.
 * این اسکریپت همان چک‌لیست `docs/MANUAL-STEPS.md` است به‌صورت قابل‌تکرار و
 * idempotent: فهرست چک‌های لازم از `.github/workflows/main.yml` خوانده می‌شود
 * تا با اضافه‌شدن job جدید، فهرست قدیمی نماند.
 *
 *   node scripts/apply-branch-protection.mjs           # فقط نمایش payload (dry-run)
 *   node scripts/apply-branch-protection.mjs --apply   # اعمال واقعی (نیازمند gh auth با دسترسی admin)
 *
 * تصمیم‌های پیاده‌شده از `docs/CODE-REVIEW.md` §۳ و DEC-042 می‌آیند:
 *   - تأییدیه پس از commit جدید باطل می‌شود (dismiss_stale_reviews)
 *   - تأییدیهٔ Code Owner لازم است (require_code_owner_reviews)
 *   - حداقل ۱ تأییدیه در GitHub؛ سقف ۲ برای قابلیت/API عمومی با برچسب `review:2` و
 *     بازبین دوم اعمال می‌شود (GitHub حداقلِ سراسری دارد، نه شرطی).
 *   - حل‌شدن گفت‌وگوها پیش از merge (required_conversation_resolution)
 *   - تاریخچهٔ خطی، بدون force-push و بدون حذف شاخه.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WORKFLOW = join(ROOT, '.github', 'workflows', 'main.yml');

/** برچسب‌های PR که `docs/CODE-REVIEW.md` و `docs/MANUAL-STEPS.md` به آن‌ها ارجاع می‌دهند. */
export const PR_LABELS = [
  { name: 'review:security', color: 'b60205', description: 'مسیر حساس — نیازمند تأیید تیم امنیت' },
  { name: 'review:2', color: 'd93f0b', description: 'نیازمند بازبین دوم (قابلیت جدید/API عمومی)' },
  { name: 'needs-changeset', color: 'fbca04', description: 'تغییر منتشرشدنی بدون changeset' },
  { name: 'hotfix', color: 'e99695', description: 'مسیر فوری انتشار' },
];

/**
 * jobهای CI از `main.yml` (کلیدهای زیر `jobs:`) با شرط‌های سطح job.
 *
 * @param {string} [file] مسیر فایل ورک‌فلو.
 * @returns {{ name: string, conditional: boolean }[]} jobها به ترتیب فایل.
 */
export function readWorkflowJobs(file = WORKFLOW) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const jobs = [];
  let inJobs = false;
  let current = null;
  for (const line of lines) {
    if (/^jobs:\s*$/.test(line)) {
      inJobs = true;
      continue;
    }
    if (!inJobs) continue;
    if (/^\S/.test(line) && !/^\s*#/.test(line)) break; // پایان بلوک jobs
    const m = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(line);
    if (m) {
      current = { name: m[1], conditional: false };
      jobs.push(current);
      continue;
    }
    // شرط سطح job (`if:` با ۴ فاصله) — مثل job `release` که فقط روی tag اجرا می‌شود.
    if (current && /^ {4}if:/.test(line)) current.conditional = true;
  }
  return jobs;
}

/**
 * payload محافظت شاخه برای `PUT /repos/{owner}/{repo}/branches/{branch}/protection`.
 *
 * @param {string[]} jobs نام jobهای CI که باید required status check باشند.
 * @returns {Record<string, unknown>} بدنهٔ درخواست API گیت‌هاب.
 */
export function buildProtectionPayload(jobs) {
  return {
    required_status_checks: { strict: true, contexts: [...jobs] },
    enforce_admins: false,
    required_pull_request_reviews: {
      dismiss_stale_reviews: true,
      require_code_owner_reviews: true,
      required_approving_review_count: 1,
      require_last_push_approval: true,
    },
    restrictions: null,
    required_linear_history: true,
    allow_force_pushes: false,
    allow_deletions: false,
    required_conversation_resolution: true,
    block_creations: false,
  };
}

/** `owner/repo` از ریموت `origin`. */
function repoSlug() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  const url = execFileSync('git', ['remote', 'get-url', 'origin'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
  const m = /github\.com[:/]([^/]+)\/([^/.]+)(?:\.git)?$/.exec(url);
  if (!m) throw new Error(`cannot parse GitHub repo from origin url: ${url}`);
  return `${m[1]}/${m[2]}`;
}

function gh(args, input) {
  return execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', input });
}

function main() {
  const apply = process.argv.includes('--apply');
  const allJobs = readWorkflowJobs();
  // jobهای شرطی (مثل `release` که فقط روی tag اجرا می‌شود) هرگز روی PR سبز
  // نمی‌شوند، پس required status check گذاشتنشان همهٔ mergeها را قفل می‌کند.
  const jobs = allJobs.filter((j) => !j.conditional).map((j) => j.name);
  const skipped = allJobs.filter((j) => j.conditional).map((j) => j.name);
  const payload = buildProtectionPayload(jobs);
  const slug = repoSlug();
  const branch = process.env.ZENITH_PROTECTED_BRANCH ?? 'main';

  console.log(`repo=${slug} branch=${branch} checks=${jobs.length}`);
  if (skipped.length) console.log(`skipped (conditional): ${skipped.join(', ')}`);
  console.log(JSON.stringify(payload, null, 2));

  if (!apply) {
    console.log('\n(dry-run) برای اعمال: node scripts/apply-branch-protection.mjs --apply');
    return;
  }

  gh(
    ['api', '-X', 'PUT', `repos/${slug}/branches/${branch}/protection`, '--input', '-'],
    JSON.stringify(payload),
  );
  console.log(`\n✅ محافظت شاخهٔ ${branch} اعمال شد (${jobs.length} چک اجباری).`);

  for (const label of PR_LABELS) {
    gh([
      'label',
      'create',
      label.name,
      '--color',
      label.color,
      '--description',
      label.description,
      '--force',
    ]);
  }
  console.log(`✅ ${PR_LABELS.length} برچسب PR ساخته/به‌روز شد.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
