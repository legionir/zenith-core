// packages/runtime/src/directives/ref.ts

import { logger } from '@zenith/logger';
import type { BindContext } from '@zenith/runtime-core';

// FEATURE (v0.5.0): zen-ref — bind کردن یک عنصر DOM به یک Signal در State.
//
// کاربرد:
//   <button zen-ref="myButton">Click me</button>
//   <input zen-ref="$emailInput" type="email" />
//   <canvas zen-ref="chartCanvas"></canvas>
//
//   const state = {
//     myButton: signal<HTMLButtonElement | null>(null),
//     emailInput: signal<HTMLInputElement | null>(null),
//     chartCanvas: signal<HTMLCanvasElement | null>(null),
//   };
//   Zen.start(document.getElementById('app'), state);
//
//   // حالا state.myButton.get() عنصر <button> را برمی‌گرداند.
//   state.myButton.get()?.focus();
//
// ── نحوه کار ──
//
//   1) refName از attribute خوانده می‌شود. می‌تواند با $ شروع شود یا نکند.
//      مثلاً "myButton" و "$myButton" هر دو به key "myButton" تبدیل می‌شوند.
//   2) leading $ را strip می‌کنیم تا key نهایی به‌دست بیاید.
//   3) در context (که می‌تواند state یا context wrapper باشد)، به دنبال
//      یک Signal با آن key می‌گردیم. ما هم context[key] و context['$' + key]
//      را چک می‌کنیم تا با هر دو حالت (state با key بدون $ یا context با
//      key با $) سازگار باشیم.
//   4) اگر مقدار پیدا شده دارای متد .set باشد (یعنی یک Signal است)،
//      signal.set(el) را صدا می‌زنیم تا عنصر در Signal ذخیره شود.
//   5) در dispose، signal.set(null) را صدا می‌زنیم تا Signal پاک شود
//      و reference به عنصر از بین برود (برای جلوگیری از memory leak).
//
// ── چرا Signal؟ ──
//
//   استفاده از Signal به‌جای یک plain reference دو مزیت دارد:
//     1) Reactive: Effectهایی که به این Signal دسترسی دارند، وقتی عنصر
//        mount/unmount می‌شود، دوباره اجرا می‌شوند.
//     2) Consistent API: Signal با بقیه فریم‌ورک سازگار است.

/**
 * پردازش دایرکتیو zen-ref روی یک عنصر.
 *
 * @param el عنصر HTML (حاوی zen-ref).
 * @param ctx BindContext (expr نام ref است، context شامل state/سیگنالها).
 * @returns تابع Dispose — در صدا زدن، signal.set(null) را اجرا می‌کند.
 *
 * @public
 */
export function processRef(el: HTMLElement, ctx: BindContext): () => void {
  const { context } = ctx;
  const refName = ctx.expr;

  // leading $ را strip می‌کنیم تا key نهایی به‌دست بیاید.
  const key = refName.startsWith('$') ? refName.slice(1) : refName;

  // در context به دنبال یک Signal با آن key می‌گردیم.
  // هم context[key] و هم context['$' + key] را چک می‌کنیم.
  let target: { set: (v: unknown) => void } | undefined;

  try {
    const direct = context[key];
    if (direct && typeof (direct as { set?: unknown }).set === 'function') {
      target = direct as { set: (v: unknown) => void };
    } else {
      const dollarKey = '$' + key;
      const dollarVal = context[dollarKey];
      if (dollarVal && typeof (dollarVal as { set?: unknown }).set === 'function') {
        target = dollarVal as { set: (v: unknown) => void };
      }
    }
  } catch (err) {
    logger.error(
      `[Zenith zen-ref] Failed to read ref "${refName}": ${err instanceof Error ? err.message : String(err)}`,
    );
    return () => {};
  }

  if (target) {
    try {
      target.set(el);
    } catch (err) {
      logger.error(
        `[Zenith zen-ref] Failed to set ref: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    // dispose: signal.set(null) برای جلوگیری از memory leak.
    return () => {
      try {
        target.set(null);
      } catch (err) {
        logger.error(
          `[Zenith zen-ref] Failed to clear ref: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    };
  }

  // اگر Signal پیدا نشد، no-op dispose.
  logger.warn(
    `[Zenith zen-ref] No Signal found for ref "${refName}". ` +
      `Make sure state has a Signal at key "${key}" (with a .set method).`,
  );
  return () => {};
}
