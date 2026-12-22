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
 * ⚠️ contexts باید «نام چک» باشند، نه «کلید job»
 * -------------------------------------------------
 * GitHub برای `required_status_checks.contexts` **نام چک‌ها** (همان `name:` هر
 * job، بعد از بسط matrix) را می‌خواهد؛ نه کلید job در YAML. اگر کلید job
 * (`lint`, `unit`, …) فرستاده شود، GitHub آن‌ها را check context موجود نمی‌بیند و
 * همهٔ PRها **برای همیشه** قفل می‌شوند (status check ای که هرگز سبز نمی‌شود).
 * به‌همین‌دلیل این اسکریپت نام‌های واقعی را می‌سازد، ارجاع‌های
 * `${{ matrix.x }}` را از `strategy.matrix` بسط می‌دهد و در حالت `--apply`
 * فهرست را با check-runهای واقعی همان شاخه مقایسه می‌کند و در صورت ناهم‌خوانی
 * اعمال نمی‌کند (`--skip-verify` برای رد کردن این گارد).
 *
 * تصمیم‌های پیاده‌شده از `docs/CODE-REVIEW.md` §۳ و DEC-042 می‌آیند:
 *   - تأییدیه پس از commit جدید باطل می‌شود (dismiss_stale_reviews)
 *   - تاریخچهٔ خطی، بدون force-push و بدون حذف شاخه
 *   - حل‌شدن گفت‌وگوها پیش از merge (required_conversation_resolution)
 *   - پروفایل سخت (DEC-042): `enforce_admins: true` تا admin هم از CI سبز و
 *     تاریخچهٔ خطی عبور کند، و `required_approving_review_count: 0` +
 *     `require_code_owner_reviews: false` چون مخزن تک‌توسعه‌دهنده است و تأییدیهٔ
 *     اجباری خودفریبی/خودتأییدی می‌سازد. بازبینی همچنان در سطح فرایند
 *     (`docs/CODE-REVIEW.md`) انجام می‌شود و برچسب `review:security` آن را نشان می‌دهد.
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

/** قواعد محافظت شاخه، مستقل از فهرست چک‌ها (پروفایل سخت — DEC-042). */
export const PROTECTION_RULES = {
  enforce_admins: true,
  required_pull_request_reviews: {
    dismiss_stale_reviews: true,
    require_code_owner_reviews: false,
    required_approving_review_count: 0,
    require_last_push_approval: false,
  },
  restrictions: null,
  required_linear_history: true,
  allow_force_pushes: false,
  allow_deletions: false,
  block_creations: false,
  required_conversation_resolution: true,
};

const MATRIX_REF = /\$\{\{\s*matrix\.([A-Za-z0-9_-]+)\s*\}\}/;
const MATRIX_REF_G = /\$\{\{\s*matrix\.([A-Za-z0-9_-]+)\s*\}\}/g;

function stripQuotes(value) {
  return value.trim().replace(/^['"](.*)['"]$/s, '$1');
}

/** `[a, b, c]` خطی را به آرایه تبدیل می‌کند؛ `null` یعنی فهرست بلوکی در ادامهٔ خطوط. */
function parseInlineList(raw) {
  const inner = raw.trim().replace(/^\[|\]$/g, '');
  if (!inner.trim()) return null;
  return inner
    .split(',')
    .map((part) => stripQuotes(part))
    .filter(Boolean);
}

/**
 * jobهای CI از `main.yml` (کلیدهای زیر `jobs:`) با نام چک و مقادیر matrix.
 *
 * @param {string} [file] مسیر فایل ورک‌فلو.
 * @returns {{ key: string, name: string, conditional: boolean, matrix: Record<string, string[]> }[]}
 *   jobها به ترتیب فایل. `name` همان نام چکی است که GitHub نشان می‌دهد (با
 *   `${{ matrix.x }}` بسط‌نیافته) و در نبودِ `name:` به کلید job برمی‌گردد.
 */
export function readWorkflowJobs(file = WORKFLOW) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const jobs = [];
  let inJobs = false;
  let current = null;
  let section = null; // 'strategy' | 'matrix'
  let lastMatrixKey = null;

  for (const line of lines) {
    if (/^jobs:\s*$/.test(line)) {
      inJobs = true;
      continue;
    }
    if (!inJobs) continue;
    if (/^\S/.test(line) && !/^\s*#/.test(line)) break; // پایان بلوک jobs

    const key = /^ {2}([A-Za-z0-9_.-]+):\s*$/.exec(line);
    if (key) {
      current = { key: key[1], name: key[1], conditional: false, matrix: {} };
      jobs.push(current);
      section = null;
      lastMatrixKey = null;
      continue;
    }
    if (!current || /^ {2}#/.test(line) || /^ {4}#/.test(line)) continue;

    if (/^ {4}name:\s*/.test(line)) {
      const value = /^ {4}name:\s*(.*?)\s*$/.exec(line);
      if (value && value[1]) current.name = stripQuotes(value[1]);
      section = null;
      continue;
    }
    // شرط سطح job (`if:` با ۴ فاصله) — مثل job `release` که فقط روی tag اجرا می‌شود.
    if (/^ {4}if:\s*/.test(line)) {
      current.conditional = true;
      section = null;
      continue;
    }
    if (/^ {4}strategy:\s*$/.test(line)) {
      section = 'strategy';
      continue;
    }
    if (
      /^ {4}(runs-on|steps|uses|needs|permissions|env|outputs|timeout-minutes|concurrency):/.test(
        line,
      )
    ) {
      section = null;
      continue;
    }
    if (section === 'strategy') {
      const matrix = /^ {6}matrix:\s*(.*)$/.exec(line);
      if (matrix) {
        section = 'matrix';
        const inline = matrix[1] && matrix[1].trim();
        if (inline && inline.startsWith('{')) {
          for (const pair of inline.replace(/^\{|\}$/g, '').split(',')) {
            const [k, v] = pair.split(':');
            if (k && v) current.matrix[k.trim()] = parseInlineList(v) ?? [];
          }
        }
        continue;
      }
      continue;
    }
    if (section === 'matrix') {
      const entry = /^ {8}([A-Za-z0-9_-]+):(?:\s*(.*))?$/.exec(line);
      if (entry) {
        lastMatrixKey = entry[1];
        current.matrix[lastMatrixKey] = parseInlineList(entry[2] ?? '') ?? [];
        continue;
      }
      const item = /^ {10}- (.+)$/.exec(line);
      if (item && lastMatrixKey) {
        current.matrix[lastMatrixKey].push(stripQuotes(item[1]));
        continue;
      }
      if (/^ {6}[^\s#]/.test(line)) section = null; // برگشت به سطح strategy
      continue;
    }
  }
  return jobs;
}

/**
 * نام‌های چکی که یک job تولید می‌کند (بسط `${{ matrix.x }}`).
 *
 * @param {{ key: string, name: string, matrix: Record<string, string[]> }} job
 * @returns {string[]} یک نام برای job بدون matrix، چند نام برای job ماتریسی.
 */
export function expandJobCheckNames(job) {
  const template = job.name ?? job.key;
  const refs = [...template.matchAll(new RegExp(MATRIX_REF_G.source, 'g'))].map((m) => m[1]);
  if (!refs.length) return [template];

  let names = [template];
  for (const ref of refs) {
    const values = job.matrix?.[ref];
    if (!values?.length) return [template]; // ماتریس ناشناخته → نام خام، بهتر از حذف
    names = names.flatMap((name) =>
      values.map((value) => name.replace(new RegExp(MATRIX_REF_G.source, 'g'), value)),
    );
  }
  return names.filter((name) => !MATRIX_REF.test(name));
}

/**
 * فهرست contexts واقعی برای `required_status_checks` (نام چک‌ها، بدون job شرطی).
 *
 * @param {{ key: string, name: string, conditional: boolean }[]} jobs
 * @returns {string[]} نام چک‌ها به ترتیب ورک‌فلو، بدون تکرار.
 */
export function requiredCheckNames(jobs) {
  const names = [];
  for (const job of jobs) {
    if (job.conditional) continue;
    for (const name of expandJobCheckNames(job)) {
      if (!names.includes(name)) names.push(name);
    }
  }
  return names;
}

/**
 * payload محافظت شاخه برای `PUT /repos/{owner}/{repo}/branches/{branch}/protection`.
 *
 * @param {string[]} contexts نام چک‌های CI که باید required status check باشند.
 * @returns {Record<string, unknown>} بدنهٔ درخواست API گیت‌هاب.
 */
export function buildProtectionPayload(contexts) {
  // کلید job فقط برای jobهایی که `name:` جدا دارند خطر است؛ اگر jobی `name:`
  // نداشته باشد، نام چکِ گیت‌هاب خودش همان کلید است و کنار گذاشتن آن اشتباه می‌شود.
  const keyOnlyKeys = new Set(
    readWorkflowJobs()
      .filter((job) => job.name !== job.key)
      .map((job) => job.key),
  );
  const invalid = contexts.filter(
    (context) => MATRIX_REF.test(context) || keyOnlyKeys.has(context),
  );
  if (invalid.length) {
    throw new Error(
      `contexts must be check-run names, not workflow job keys: ${invalid.join(', ')}`,
    );
  }
  return {
    required_status_checks: { strict: true, contexts: [...contexts] },
    ...PROTECTION_RULES,
    required_pull_request_reviews: { ...PROTECTION_RULES.required_pull_request_reviews },
  };
}

/**
 * نام‌هایی از فهرست اجباری که در check-runهای واقعی وجود ندارند.
 *
 * @param {string[]} required نام‌های موردنیاز.
 * @param {string[]} actual نام check-runهای واقعی همان کامیت شاخه.
 * @returns {string[]} نام‌های غایب (خالی = سالم).
 */
export function missingContexts(required, actual) {
  const known = new Set(actual);
  return required.filter((name) => !known.has(name));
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

/** نام check-runهای واقعی سرِ شاخه (منبع حقیقت گیت‌هاب). */
function actualCheckNames(slug, branch) {
  const raw = gh([
    'api',
    `repos/${slug}/commits/${branch}/check-runs?per_page=100`,
    '--jq',
    '[.check_runs[].name]|unique',
  ]);
  const names = JSON.parse(raw);
  return Array.isArray(names) ? names : [];
}

function main() {
  const apply = process.argv.includes('--apply');
  const skipVerify = process.argv.includes('--skip-verify');
  const allJobs = readWorkflowJobs();
  // jobهای شرطی (مثل `release` که فقط روی tag اجرا می‌شود) هرگز روی PR سبز
  // نمی‌شوند، پس required status check گذاشتنشان همهٔ mergeها را قفل می‌کند.
  const contexts = requiredCheckNames(allJobs);
  const skipped = allJobs.filter((j) => j.conditional).map((j) => j.key);
  const payload = buildProtectionPayload(contexts);
  const slug = repoSlug();
  const branch = process.env.ZENITH_PROTECTED_BRANCH ?? 'main';

  console.log(`repo=${slug} branch=${branch} contexts=${contexts.length}`);
  if (skipped.length) console.log(`skipped (conditional): ${skipped.join(', ')}`);
  console.log(contexts.map((c) => `  - ${c}`).join('\n'));
  console.log(JSON.stringify(payload, null, 2));

  if (!apply) {
    console.log('\n(dry-run) برای اعمال: node scripts/apply-branch-protection.mjs --apply');
    return;
  }

  if (!skipVerify) {
    const actual = actualCheckNames(slug, branch);
    const missing = missingContexts(contexts, actual);
    if (!actual.length) {
      console.error(
        `\n❌ هیچ check-runای روی ${branch} پیدا نشد؛ اعمال انجام نشد (اگر عمدی است: --skip-verify).`,
      );
      process.exitCode = 1;
      return;
    }
    if (missing.length) {
      console.error(
        `\n❌ این نام‌ها در check-runهای واقعی ${branch} نیستند: ${missing.join(', ')}`,
      );
      console.error('   اعمال با این فهرست همهٔ PRها را قفل می‌کند؛ متوقف شد.');
      process.exitCode = 1;
      return;
    }
    console.log(`\n✅ ${contexts.length} context با check-runهای واقعی ${branch} مطابق است.`);
  }

  gh(
    ['api', '-X', 'PUT', `repos/${slug}/branches/${branch}/protection`, '--input', '-'],
    JSON.stringify(payload),
  );
  console.log(`\n✅ محافظت شاخهٔ ${branch} اعمال شد (${contexts.length} چک اجباری).`);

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
