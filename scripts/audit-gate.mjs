#!/usr/bin/env node
/**
 * #13 (رفع #65) — گیت audit وابستگی‌ها با استثنای مستند، dev-only و منقضی‌شونده.
 *
 *   node scripts/audit-gate.mjs --mode prod
 *     معادل `npm audit --omit=dev --audit-level=high`: هر advisory با severity
 *     high/critical در درخت production گیت را می‌بندد. هیچ استثنایی اینجا نیست.
 *
 *   node scripts/audit-gate.mjs --mode full
 *     معادل `npm audit --audit-level=low` روی کل درخت (prod+dev)، با یک تفاوت
 *     کنترل‌شده: advisoryهایی که (الف) در scripts/audit-allowlist.json ثبت شده‌اند،
 *     (ب) scope آن‌ها dev-only است، (ج) منقضی نشده‌اند و (د) در گزارش production
 *     دیده نمی‌شوند، مجاز شمرده می‌شوند. هر مورد دیگر — از جمله advisory جدید،
 *     ردیف منقضی و ردیفی که به prod می‌رسد — گیت را قرمز می‌کند.
 *
 * چرا اسکریپت و نه فقط چند دستور در YAML؟ npm audit مکانیزم استثنا ندارد؛
 * `|| true` یا فیلتر کردن خروجی متنی، گیت را غیرقابل اعتماد می‌کند. اینجا استثنا
 * خودش داده است (JSON)، تاریخ انقضا دارد و در CI قابل بازبینی است (#266، DEC-040).
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWLIST_PATH = join(ROOT, 'scripts', 'audit-allowlist.json');

/** ترتیب severity مطابق `npm audit --audit-level`؛ severity ناشناخته fail-closed است. */
const SEVERITY_ORDER = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
const GHSA_RE = /\bGHSA-[A-Za-z0-9-]+\b/i;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function severityRank(severity) {
  return Object.hasOwn(SEVERITY_ORDER, severity) ? SEVERITY_ORDER[severity] : SEVERITY_ORDER.high;
}

function dedupeFindings(findings) {
  const seen = new Set();
  return findings.filter((f) => {
    const key = `${f.package}|${f.ghsa ?? f.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** استخراج advisoryهای عینی از گزارش `npm audit --json` (via های رشته‌ای = بستهٔ دیگر، نه advisory). */
export function collectFindings(report) {
  const findings = [];
  for (const [pkg, vuln] of Object.entries(report?.vulnerabilities ?? {})) {
    const severity = vuln?.severity ?? 'unknown';
    for (const via of vuln?.via ?? []) {
      if (typeof via !== 'object' || via === null) continue;
      const ghsa = GHSA_RE.exec(String(via.url ?? ''))?.[0]?.toUpperCase() ?? null;
      findings.push({
        package: pkg,
        ghsa,
        // severity خود advisory (نه بیشینهٔ severity بسته) مبنای گیت است
        severity: via.severity ?? severity,
        title: via.title ?? '',
        range: via.range ?? vuln?.range ?? null,
        url: via.url ?? null,
      });
    }
  }
  return dedupeFindings(findings);
}

/** گیت production: هیچ استثنایی وجود ندارد (`--audit-level=high`). */
export function checkProductionReport(report, { minLevel = 'high' } = {}) {
  const findings = collectFindings(report);
  const errors = [];
  for (const f of findings) {
    if (severityRank(f.severity) >= severityRank(minLevel)) {
      errors.push(
        `production advisory: ${f.package} (${f.severity}${f.ghsa ? `, ${f.ghsa}` : ''}) — ${f.title}`,
      );
    }
  }
  return { errors, findings };
}

function isoDate(value, fallback = null) {
  if (typeof value === 'string' && ISO_DATE_RE.test(value.slice(0, 10)) && value.length >= 10) {
    return new Date(`${value.slice(0, 10)}T00:00:00Z`);
  }
  return fallback;
}

function formatIso(date) {
  return date.toISOString().slice(0, 10);
}

/** اعتبارسنجی ساختار ردیف‌های allowlist (فرم، scope و تاریخ انقضا) — بی‌توجه به اینکه استفاد شود یا نه. */
export function validateAllowlistEntry(entry, index) {
  const errors = [];
  const where = `allowlist[${index}]`;
  if (typeof entry?.advisory !== 'string' || !GHSA_RE.test(entry.advisory)) {
    errors.push(`${where}: advisory باید یک شناسهٔ GHSA باشد`);
  }
  if (
    !Array.isArray(entry?.packages) ||
    entry.packages.length === 0 ||
    entry.packages.some((p) => typeof p !== 'string' || !p)
  ) {
    errors.push(`${where}: packages باید فهرست غیرخالی از نام بسته باشد`);
  }
  if (entry?.scope !== 'dev-only') {
    errors.push(`${where}: scope باید "dev-only" باشد (گیت prod هیچ استثنایی ندارد)`);
  }
  if (typeof entry?.reason !== 'string' || entry.reason.trim().length === 0) {
    errors.push(`${where}: reason اجباری است`);
  }
  if (!isoDate(entry?.expires)) {
    errors.push(`${where}: expires باید تاریخ ISO (YYYY-MM-DD) باشد`);
  }
  return errors;
}

export function loadAllowlist(path = ALLOWLIST_PATH) {
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch {
    return { entries: [], errors: [`allowlist خوانده نشد: ${path}`] };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return { entries: [], errors: [`allowlist قابل تجزیه نیست (${path}): ${err.message}`] };
  }
  if (!Array.isArray(parsed?.entries)) {
    return { entries: [], errors: [`allowlist فیلد entries ندارد (${path})`] };
  }
  const entries = parsed.entries.map((entry) => ({
    ...entry,
    advisory: typeof entry?.advisory === 'string' ? entry.advisory.toUpperCase() : entry?.advisory,
    packages: Array.isArray(entry?.packages) ? entry.packages : [],
  }));
  const errors = entries.flatMap((entry, i) => validateAllowlistEntry(entry, i));
  return { entries, errors };
}

/** GHSAها بی‌توجه به بزرگی/کوچکی حرف مقایسه می‌شوند (npm همه را بزرگ می‌دهد). */
function normalizeGhsa(value) {
  return typeof value === 'string' ? value.toUpperCase() : null;
}

function entryFor(finding, entries) {
  const ghsa = normalizeGhsa(finding.ghsa);
  if (!ghsa) return null;
  return (
    entries.find(
      (e) => normalizeGhsa(e.advisory) === ghsa && e.packages.includes(finding.package),
    ) ?? null
  );
}

/**
 * داوری نهایی `--mode full`: گیت prod + استثناهای dev-only با انقضا و بررسی دسترسی‌پذیری prod.
 * تابع خالص است (بدون IO و بدون ساعت سیستم) تا رفتار گیت قابل تست باشد.
 */
export function evaluateAudit({ prodReport, fullReport, allowlist, now = new Date() }) {
  const errors = [];
  const warnings = [];
  const allowed = [];
  const prodFindings = collectFindings(prodReport);
  const fullFindings = collectFindings(fullReport);
  const entries = allowlist?.entries ?? [];
  const today = now instanceof Date ? now : isoDate(now, new Date(0));

  for (const error of allowlist?.errors ?? []) errors.push(error);

  // (۱) درخت production: هیچ استثنایی، حتی برای ردیف‌های allowlist.
  for (const error of checkProductionReport(prodReport).errors) errors.push(error);

  // (۲) ردیفی که به درخت production می‌رسد، اصلاً مجاز نیست.
  for (const entry of entries) {
    if (prodFindings.some((f) => f.ghsa && f.ghsa === normalizeGhsa(entry.advisory))) {
      errors.push(
        `allowlist[${entry.advisory}]: همین advisory در درخت production دیده شد — استثنا شامل prod نمی‌شود`,
      );
    }
  }

  const used = new Set();

  // (۳) کل درخت: هر advisory >= low باید یا استثنای واجدشرایط باشد یا گیت را ببندد.
  for (const finding of fullFindings) {
    if (severityRank(finding.severity) < severityRank('low')) continue;
    if (finding.ghsa && prodFindings.some((f) => f.ghsa === finding.ghsa)) continue; // در بند ۱ گزارش شد
    const entry = entryFor(finding, entries);
    if (!entry) {
      errors.push(
        `advisory بدون استثنا: ${finding.package} (${finding.severity}${finding.ghsa ? `, ${finding.ghsa}` : ''}) — ${finding.title}`,
      );
      continue;
    }
    used.add(normalizeGhsa(entry.advisory));
    const expires = isoDate(entry.expires);
    if (!expires) {
      errors.push(`allowlist[${entry.advisory}]: expires نامعتبر است (${String(entry.expires)})`);
      continue;
    }
    if (expires <= today) {
      errors.push(
        `allowlist[${entry.advisory}]: در ${formatIso(expires)} منقضی شده ولی advisory هنوز هست — زنجیره را رفع کنید یا تصمیم مستند جدید ثبت کنید`,
      );
      continue;
    }
    allowed.push(
      `${finding.package} ${finding.ghsa} (${finding.severity}) تا ${formatIso(expires)}`,
    );
  }

  // (۴) ردیف بی‌استفاده فقط هشدار است (حذف را یادآوری می‌کند) — تاریخ انقضا سقف سخت است.
  for (const entry of entries) {
    if (
      !used.has(normalizeGhsa(entry.advisory)) &&
      !errors.some((e) => e.includes(`allowlist[${entry.advisory}]`))
    ) {
      warnings.push(`allowlist[${entry.advisory}] دیگر مصداقی ندارد (stale) — ردیف را بردارید`);
    }
  }

  return { ok: errors.length === 0, errors, warnings, allowed, prodFindings, fullFindings };
}

function runNpmAudit(extraArgs) {
  const res = spawnSync('npm', ['audit', ...extraArgs, '--json'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (res.error) throw res.error;
  try {
    return JSON.parse(res.stdout ?? '');
  } catch {
    throw new Error(
      `npm audit ${extraArgs.join(' ')} --json خروجی JSON نداد (exit ${res.status}): ${String(res.stderr ?? '').slice(0, 400)}`,
    );
  }
}

function parseMode(argv) {
  const flag = argv.find((a) => a === '--mode' || a.startsWith('--mode='));
  if (!flag) return 'full';
  const value = flag.includes('=') ? flag.slice('--mode='.length) : argv[argv.indexOf(flag) + 1];
  if (value === 'prod' || value === 'full') return value;
  throw new Error(`--mode نامعتبر: ${value ?? '(خالی)'} (مجاز: prod | full)`);
}

function reportCounts(report) {
  const v = report?.metadata?.vulnerabilities ?? {};
  return `info=${v.info ?? 0} low=${v.low ?? 0} moderate=${v.moderate ?? 0} high=${v.high ?? 0} critical=${v.critical ?? 0}`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  try {
    const mode = parseMode(process.argv.slice(2));
    const prodReport = runNpmAudit(['--omit=dev']);

    if (mode === 'prod') {
      const { errors } = checkProductionReport(prodReport);
      if (errors.length > 0) {
        for (const err of errors) console.error(`❌ [audit-gate:prod] ${err}`);
        console.error(`❌ [audit-gate:prod] production: ${reportCounts(prodReport)}`);
        process.exit(1);
      }
      console.log(
        `✅ audit-gate:prod (npm audit --omit=dev --audit-level=high): ${reportCounts(prodReport)}`,
      );
      process.exit(0);
    }

    const fullReport = runNpmAudit([]);
    const allowlist = loadAllowlist();
    const result = evaluateAudit({ prodReport, fullReport, allowlist });

    for (const warning of result.warnings) console.warn(`⚠️ [audit-gate] ${warning}`);
    for (const advisory of result.allowed)
      console.log(`ℹ️ [audit-gate] استثنای dev-only: ${advisory}`);
    for (const err of result.errors) console.error(`❌ [audit-gate] ${err}`);

    if (!result.ok) {
      console.error(
        `❌ audit-gate:full — production: ${reportCounts(prodReport)} | prod+dev: ${reportCounts(fullReport)}`,
      );
      process.exit(1);
    }
    console.log(
      `✅ audit-gate:full (npm audit --audit-level=low): production: ${reportCounts(prodReport)} | prod+dev: ${reportCounts(fullReport)} | استثنا: ${result.allowed.length}`,
    );
    process.exit(0);
  } catch (err) {
    console.error(`❌ [audit-gate] ${err.message}`);
    process.exit(1);
  }
}
