// packages/runtime/src/directives/html.ts
//
// دایرکتیو zen-html: رندر HTML واقعی (با Sanitizer).
//
// کاربرد:
//   <div zen-html="$userComment"></div>
//   <span zen-html="$richText"></span>
//
// ── تفاوت با zen-text ──
//   - zen-text: مقدار را به‌صورت متن ساده (textContent) رندر می‌کند. ایمن.
//   - zen-html: مقدار را به‌صورت HTML (innerHTML) رندر می‌کند. نیاز به Sanitizer دارد.
//
// ── امنیت ──
//   zen-html **همیشه** قبل از تزریق به DOM، مقدار را از Sanitizer عبور می‌دهد.
//   این کار از حملات XSS جلوگیری می‌کند. حتی اگر داده‌ی ورودی از دیتابیس
//   آمده باشد (و احتمالاً قبلاً sanitize شده باشد)، دوباره sanitize می‌شود
//   (Defense in Depth).
//
// ── چرا همیشه sanitize؟ ──
//   ممکن است داده از منابع مختلفی آمده باشد:
//     - ورودی کاربر (که ممکن است هکر باشد)
//     - API خارجی (که ممکن است آلوده باشد)
//     - دیتابیس (که ممکن است قبلاً آلوده شده باشد)
//   همیشه sanitize کردن، اطمینان می‌دهد که حتی اگر یکی از این منابع آلوده
//   باشد، DOM شما در امان است.
//
// ── Memory Leak Prevention ──
//   این تابع یک Dispose برمی‌گرداند تا walker بتواند آن را در unmount
//   (مثلاً در zen-if=false) فراخوانی کند. این کار از Memory Leak جلوگیری می‌کند.

import { effect } from '@zenith/state';
// FEATURE (v1.0.0): compileExpression — compile-once برای Hot Path.
import { compileExpression } from '@zenith/expressions';
import { sanitizeHTMLUnsafe } from '@zenith/security';
import { reportError } from '@zenith/error-boundary';
import type { BindContext } from '@zenith/runtime-core';

/**
 * پردازش دایرکتیو zen-html روی یک عنصر.
 *
 * این تابع:
 *   1) Expression را در context ارزیابی می‌کند.
 *   2) مقدار را به رشته تبدیل می‌کند.
 *   3) رشته را با Sanitizer پاکسازی می‌کند.
 *   4) HTML پاکسازی‌شده را در innerHTML عنصر قرار می‌دهد.
 *
 * هر بار که مقدار تغییر کند، این مراحل تکرار می‌شود.
 *
 * @param el عنصر HTML.
 * @param ctx BindContext (expr و context از ctx گرفته می‌شوند).
 * @returns تابع Dispose برای پاکسازی Effect.
 *
 * @public
 */
export function processHtml(el: HTMLElement, ctx: BindContext): () => void {
  // FEATURE (v1.0.0): compile-once — expr فقط یک‌بار parse می‌شود.
  const evalFn = compileExpression(ctx.expr);
  // FEATURE (v1.0.0): Property Diffing — اگر مقدار با قبلی برابر است، skip کن.
  let prevValue: unknown = undefined;
  let isFirstRun = true;

  const dispose = effect(() => {
    let value: unknown;
    try {
      value = evalFn(ctx.context);
    } catch (err) {
      reportError(err as Error, 'expression', { expression: ctx.expr, element: el });
      return;
    }

    // اگر مقدار با قبلی برابر است و این اولین اجرا نیست، skip کن.
    if (!isFirstRun && prevValue === value) return;
    prevValue = value;
    isFirstRun = false;

    const html = value === null || value === undefined ? '' : String(value);
    el.innerHTML = sanitizeHTMLUnsafe(html);
  });

  return dispose;
}
