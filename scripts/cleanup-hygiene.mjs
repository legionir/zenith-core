#!/usr/bin/env node
// #116 (DEC-032) — گیت پروتکل یکسان cleanup:
//  1. هر تابع exportشدهٔ `process*`/`bind*`/`on*` در packages/*/src باید نوع
//     بازگشتی Cleanup (`() => void` یا `Cleanup`) داشته باشد — نه `void`.
//     `on*` = APIهای «ثبت + لغو ثبت» (مثل `onGlobalReset`، `onError`،
//     `onStateChange`): هر ثبت باید دستهٔ لغو برگرداند (DEC-032). استثنا:
//     قلاب‌های چرخهٔ عمر (`onMount`/`onUnmount`/`onUpdate`) که به دامنهٔ فعال
//     وابسته‌اند و per-call teardown ندارند — در LIFECYCLE_HOOK_ALLOWLIST با
//     دلیل ثبت شده‌اند.
//     استثنای نام‌گذاری: processFetchWithCache یک utility داده (Promise) با
//     پیشوند اشتباه است؛ در PROCESS_NAME_ALLOWLIST با دلیل ثبت شده.
//     controllerها (VirtualListController) خود تابعِ قابل‌صدازدن‌اند و در
//     DEC-032 مستند شده‌اند.
//  2. هیچ عضو عمومی `destroy`/`cancel`/`stop` نباید غیر-alias باشد:
//     alias یعنی TSDoc `@deprecated` پیش از عضو + در همان فایل
//     `deprecate('ZEN-DEPR-…', '<x>.destroy()')` فراخوانی شود و `dispose`
//     در فایل وجود داشته باشد. نام‌های رفتاری (چرخهٔ عمر نیستند) در
//     BEHAVIORAL_ALLOWLIST با اشاره به DEC-032 ثبت‌اند و خود فایل هم باید
//     کامنت DEC-032 داشته باشد.
//
// idempotency و تست‌های نشت رفتاری در packages/*/test/cleanup-protocol.test.ts
// سنجیده می‌شوند؛ این گیت قرارداد سطح API را قفل می‌کند.
//
// `checkCleanupHygiene(pkgRoot)` به‌صورت pure export می‌شود تا با fixture
// مصنوعی در scripts/test/cleanup-hygiene.test.mjs قابل تست باشد (قرمز-پیش-رفع).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * allowlist «نام رفتاری» که چرخهٔ عمر نیست (DEC-032):
 * فایل → عضو → دلیل. خود فایل هم باید کامنت DEC-032 داشته باشد (چک می‌شود
 * تا allowlist بی‌سند نماند).
 */
export const BEHAVIORAL_ALLOWLIST = {
  // TransitionRun.cancel: لغو یک *اجرای* در حال انجام (run-scoped)؛
  // خودِ controller dispose() دارد.
  'packages/transition/src/transition-core.ts': {
    cancel: 'run-scoped cancellation semantics, not lifecycle (DEC-032)',
  },
  'packages/transition/src/transition-types.ts': {
    cancel: 'run-scoped cancellation semantics, not lifecycle (DEC-032)',
  },
  // Zen.stop: فرمان خاموش‌کردن کامل اپ با usage متفاوت از dispose یک نمونه.
  'packages/runtime/src/api-types.ts': {
    stop: 'framework shutdown verb, not per-instance lifecycle (DEC-032)',
  },
  'packages/runtime/src/zen.ts': {
    stop: 'framework shutdown verb, not per-instance lifecycle (DEC-032)',
  },
  // فیلد بولی نتیجهٔ validate — اصلاً متد نیست.
  'packages/schema/src/validate-check.ts': {
    stop: 'boolean result field, not a method (DEC-032)',
  },
  // tooling CLI: هندل server تستی.
  'packages/cli/src/lighthouse.ts': {
    stop: 'tooling-only server handle (DEC-032)',
  },
  // SWController.destroy: alias منسوخ برای dispose() در یک اعلان type-only؛
  // فراخوانی deprecate('ZEN-DEPR-024', ...) در پیاده‌سازی (sw-register.ts) است،
  // و interface نمی‌تواند آن را صدا بزند.
  'packages/service-worker/src/sw-types.ts': {
    destroy:
      'deprecated alias for dispose() in a type-only declaration; deprecate() call lives in sw-register.ts (DEC-032)',
  },
  // شکل res در آداپتور SSR آینهٔ API گرهٔ Node است (destroyed/destroy)؛ عضو Zenith نیست.
  'packages/ssr/src/render-adapters.ts': {
    destroy: 'Node ServerResponse shape mirror, not a Zenith lifecycle member (DEC-032)',
  },
  // متغیر محلی Cleanup داخل processPortal (نام سایه، نه عضو عمومی)؛
  // اسکنر متنی آن را عضو می‌بیند.
  'packages/ui/src/portal.ts': {
    stop: 'local Cleanup variable inside processPortal, not a public member (DEC-032)',
  },
};

/**
 * استثنای rule #1 برای قلاب‌های چرخهٔ عمر (DEC-032): این‌ها «ثبت لغو» نیستند،
 * ثبت در دامنهٔ فعال‌اند و teardown آن‌ها به dispose خودِ کامپوننت/دایرکتیو
 * گره خورده (نه یک handle برگشتی). فایل هم باید کامنت DEC-032 داشته باشد.
 */
export const LIFECYCLE_HOOK_ALLOWLIST = {
  'packages/runtime-core/src/scope.ts': {
    onMount: 'component-scope lifecycle hook — teardown به dispose دامنه گره خورده (DEC-032)',
    onUnmount: 'component-scope lifecycle hook — teardown به dispose دامنه گره خورده (DEC-032)',
    onUpdate: 'component-scope lifecycle hook — teardown به dispose دامنه گره خورده (DEC-032)',
  },
};

/** استثنای rule #1 (پیشوند نام‌گذاری اشتباه) — فایل → تابع → دلیل. */
export const PROCESS_NAME_ALLOWLIST = {
  'packages/data/src/fetcher.ts': {
    processFetchWithCache:
      'data-fetch utility returning Promise (misleading legacy prefix); its directive twin processFetch returns Cleanup (#116/DEC-032)',
  },
  // processLazyDirective قرارداد disposes-array دارد (cleanup را در آرایهٔ
  // ورودی ثبت می‌کند)، نه Cleanup برگشتی؛ نام process* گمراه‌کننده است.
  'packages/runtime/src/directives/lazy.ts': {
    processLazyDirective:
      'disposes-array contract, not a Cleanup-returning process* (#116/DEC-032)',
  },
  // processNodeDirectives هم قرارداد disposes-array دارد (void).
  'packages/runtime/src/node-directives.ts': {
    processNodeDirectives:
      'disposes-array contract, not a Cleanup-returning process* (#116/DEC-032)',
  },
  // processQueue تخلیه‌کنندهٔ صف mutation است (Promise<void>)، نه ثبت cleanup.
  'packages/resource/src/mutations.ts': {
    processQueue: 'mutation-queue drainer returning Promise<void> (#116/DEC-032)',
  },
  // bindSSRCallback یک wrapper تابع (ALS snapshot) برمی‌گرداند، نه دستهٔ لغو.
  'packages/ssr/src/dom-context.ts': {
    bindSSRCallback:
      'ALS callback wrapper returning a function, not a Cleanup handle (#116/DEC-032)',
  },
};

function listSources(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    const st = statSync(p);
    if (st.isDirectory()) listSources(p, out);
    else if (e.endsWith('.ts') && !e.endsWith('.d.ts')) out.push(p);
  }
  return out;
}

/** فضای خالی و کامنت‌ها را از `k` به بعد رد می‌کند. */
function skipWsAndComments(text, k) {
  while (k < text.length) {
    if (/\s/.test(text[k])) {
      k++;
      continue;
    }
    if (text.startsWith('//', k)) {
      const nl = text.indexOf('\n', k);
      k = nl === -1 ? text.length : nl + 1;
      continue;
    }
    if (text.startsWith('/*', k)) {
      const end = text.indexOf('*/', k + 2);
      k = end === -1 ? text.length : end + 2;
      continue;
    }
    break;
  }
  return k;
}

/** اندیسِ درست بعد از `}` متناظر با `{` در `open` را برمی‌گرداند (-1 اگر بسته نشد). */
function skipBalancedBraces(text, open) {
  let depth = 0;
  let inStr = null;
  for (let k = open; k < text.length; k++) {
    const c = text[k];
    if (inStr) {
      if (c === inStr) inStr = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      inStr = c;
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return k + 1;
    }
  }
  return -1;
}

/**
 * اندیس `{` بازکنندهٔ بدنهٔ تابع را از `start` (اولین کاراکتر بعد از `)`
 * پارامترها) پیدا می‌کند.
 * - بدون نوع بازگشتی: همان `{` بدنه است.
 * - نوع بازگشتیِ شیئی (`: { dispose: () => void }`) و اجتماع آن‌ها
 *   (`{…} | {…}`) اول رد می‌شوند تا `{` نوع با `{` بدنه اشتباه نشود.
 * - `;` در عمق صفر یعنی امضای overload (بدون بدنه) → -2 برمی‌گردد.
 * - پیدا نشد → -1.
 * محدودیت شناخته‌شده: نوع بازگشتیِ `Foo<{…}>` (شیء داخل `<>` بدون پرانتز)
 * پشتیبانی نمی‌شود — در مخزن چنین موردی نیست.
 */
function findBodyBrace(text, start) {
  let k = skipWsAndComments(text, start);
  if (text[k] === '{') return k;
  if (text[k] === ';') return -2;
  if (text[k] !== ':') return -1;
  k++;
  // بلوک‌های شیئیِ سر نوع بازگشتی (با `|`/`&` به‌هم پیوسته) را رد کن.
  for (;;) {
    k = skipWsAndComments(text, k);
    if (text[k] !== '{') break;
    k = skipBalancedBraces(text, k);
    if (k === -1) return -1;
    k = skipWsAndComments(text, k);
    if (text[k] === '|' || text[k] === '&') {
      k++;
      continue;
    }
    break;
  }
  let depth = 0;
  let inStr = null;
  for (; k < text.length; k++) {
    const c = text[k];
    if (inStr) {
      if (c === inStr) inStr = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      inStr = c;
      continue;
    }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === '{') {
      if (depth === 0) return k;
      depth++;
    } else if (c === '}') depth--;
    else if (c === ';' && depth === 0) return -2;
  }
  return -1;
}

/**
 * @param {string} packagesDir مسیر packages/ مخزن
 * @param {(relPath: string) => string} read متن فایل نسبت به packages/
 * @returns {{errors: string[], processChecked: number, membersChecked: number}}
 */
export function checkCleanupHygiene(packagesDir, read) {
  const errors = [];
  let processChecked = 0;
  let membersChecked = 0;

  for (const pkg of readdirSync(packagesDir)) {
    const src = join(packagesDir, pkg, 'src');
    let files;
    try {
      files = listSources(src);
    } catch {
      continue; // پکیج بدون src
    }
    for (const f of files) {
      const relf = relative(packagesDir, f).split('\\').join('/'); // "x/src/y.ts"
      const relRepo = `packages/${relf}`;
      const text = read(relRepo);

      // ── ۱. process*/bind*/on* ⇒ نوع بازگشتی Cleanup ──
      for (const m of text.matchAll(
        /^export (?:async )?function ((?:process|bind|on[A-Z])[A-Za-z]*)\s*(?:<[^>]*>)?\(/gm,
      )) {
        const name = m[1];
        if (PROCESS_NAME_ALLOWLIST[relRepo]?.[name]) continue;
        if (LIFECYCLE_HOOK_ALLOWLIST[relRepo]?.[name]) continue;
        // پیمایش تا )ِ بسته‌شوندهٔ پارامترها (تودرتو مجاز)، بعد `{` بدنه.
        const openParen = m.index + m[0].length - 1;
        let depth = 0;
        let i = openParen;
        for (; i < text.length; i++) {
          if (text[i] === '(') depth++;
          else if (text[i] === ')') {
            depth--;
            if (depth === 0) break;
          }
        }
        // `;` یعنی امضای overload (بدون بدنه) — فقط پیاده‌سازی بررسی می‌شود،
        // نه هر overload (وگرنه همان تابع چند بار با تکه‌های JSDoc/امضای بعدی
        // خطا می‌خورد: processFetchWithCache، processResource و …).
        const brace = findBodyBrace(text, i + 1);
        if (brace === -2) continue;
        if (brace === -1) {
          errors.push(`${relRepo}: ${name} — پایان امضا پیدا نشد`);
          continue;
        }
        const sig = text.slice(i + 1, brace).trim(); // مثل ": T"
        processChecked += 1;
        if (!sig.startsWith(':')) {
          errors.push(`${relRepo}: ${name} — نوع بازگشتی صریح ندارد؛ باید Cleanup برگرداند (#116)`);
          continue;
        }
        const ret = sig.slice(1).trim().replace(/\s+/g, ' ');
        // controllerها خود تابع Cleanup‌اند (VirtualListController — DEC-032)؛
        // شیء دارای `dispose: () => void` هم دستهٔ آزادسازی معتبر است
        // (bindUIValue/bindTooltipContent/bindingScope — DEC-032).
        const ok =
          ret === '() => void' ||
          ret === 'Cleanup' ||
          ret.endsWith('Controller') ||
          /dispose\s*:\s*\(\)\s*=>\s*void/.test(ret);
        if (!ok) {
          errors.push(
            `${relRepo}: ${name} — نوع بازگشتی "${ret}" باید Cleanup (() => void) باشد (#116 acceptance)`,
          );
        }
      }

      // ── ۲. عضو destroy/cancel/stop: alias یا allowlist ──
      const lines = text.split('\n');
      const allow = BEHAVIORAL_ALLOWLIST[relRepo] ?? {};
      const nameAllow = PROCESS_NAME_ALLOWLIST[relRepo] ?? {};
      const seen = new Set();
      lines.forEach((line, idx) => {
        const m = line.match(
          /^\s{2,}(?:public\s+|readonly\s+)?(destroy|cancel|stop)\s*\??\s*(?:\([^)]*\))?\s*:/,
        );
        if (!m) return;
        const name = m[1];
        seen.add(name);
        membersChecked += 1;
        if (allow[name]) return;
        const before = lines.slice(Math.max(0, idx - 8), idx).join('\n');
        // شواهد alias در سطح فایل: deprecate('ZEN-DEPR-…', '<x>.<name>()') +
        // وجود dispose در فایل (نگاشت به آن رفتاری در تست‌ها سنجیده شده).
        const hasDeprecateCall = new RegExp(
          `deprecate\\(\\s*'ZEN-DEPR-\\d+',\\s*'[^']*\\.${name}\\(\\)'`,
        ).test(text);
        const isAlias =
          /@deprecated/.test(before) && hasDeprecateCall && /dispose\s*[(?:]/.test(text);
        if (!isAlias) {
          errors.push(
            `${relRepo}:${idx + 1} — عضو "${name}" نه alias است (نیاز: @deprecated + deprecate('ZEN-DEPR-…', '<x>.${name}()') + dispose) و نه در allowlist DEC-032`,
          );
        }
      });
      for (const name of Object.keys(allow)) {
        if (!seen.has(name)) {
          errors.push(
            `${relRepo}: ردیف allowlist "${name}" دیگر عضوی با این نام ندارد — پاکش کن (#116)`,
          );
        }
      }
      if (Object.keys(allow).length && !/DEC-032/.test(text)) {
        errors.push(`${relRepo}: در BEHAVIORAL_ALLOWLIST است اما کامنت "DEC-032" در فایل نیست`);
      }
      const lifecycleAllow = LIFECYCLE_HOOK_ALLOWLIST[relRepo] ?? {};
      for (const name of Object.keys(lifecycleAllow)) {
        if (!new RegExp(`^export (?:async )?function ${name}\\s*[<(]`, 'm').test(text)) {
          errors.push(
            `${relRepo}: ردیف LIFECYCLE_HOOK_ALLOWLIST «${name}» دیگر وجود ندارد — پاکش کن (#116)`,
          );
        }
      }
      if (Object.keys(lifecycleAllow).length && !/DEC-032/.test(text)) {
        errors.push(`${relRepo}: در LIFECYCLE_HOOK_ALLOWLIST است اما کامنت "DEC-032" در فایل نیست`);
      }
      if (Object.keys(nameAllow).length && !/#116/.test(text)) {
        errors.push(`${relRepo}: در PROCESS_NAME_ALLOWLIST است اما کامنت "#116" در فایل نیست`);
      }
    }
  }
  return { errors, processChecked, membersChecked };
}

// ── حالت CLI ──
const isCli = process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isCli) {
  const { errors, processChecked, membersChecked } = checkCleanupHygiene(
    join(ROOT, 'packages'),
    (relp) => readFileSync(join(ROOT, relp), 'utf8'),
  );
  for (const e of errors) {
    console.error(`❌ cleanup-hygiene (#116): ${e}`);
  }
  if (errors.length) {
    console.error('cleanup-hygiene: FAILED');
    process.exit(1);
  } else {
    console.log(
      `✅ cleanup-hygiene (#116): ${processChecked} process*/bind*/on* با نوع بازگشتی Cleanup؛ ${membersChecked} عضو destroy/cancel/stop همگی alias یا allowlist (DEC-032)`,
    );
  }
}
