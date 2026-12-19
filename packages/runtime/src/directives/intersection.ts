// packages/runtime/src/directives/intersection.ts
//
// FEATURE (v1.0.0): دایرکتیو zen-intersection — lazy-load با IntersectionObserver.
//
// کاربرد:
//   <div zen-intersection="$onVisible()">...</div>
//   <img zen-intersection="$loadImage($src)" />
//
// این دایرکتیو یک IntersectionObserver می‌سازد و وقتی عنصر وارد viewport
// شد، یک callback (که در context ارزیابی می‌شود) را فراخوانی می‌کند.
// dispose: observer.disconnect().
// SSR-safe: اگر IntersectionObserver تعریف نشده باشد، no-op می‌شود.

import { compileExpression } from '@zenith/expressions';
import { reportError } from '@zenith/error-boundary';
import { logger } from '@zenith/logger';
import type { BindContext } from '@zenith/runtime-core';

/**
 * پردازش دایرکتیو zen-intersection روی یک عنصر.
 *
 * @param el عنصر HTML (حاوی zen-intersection).
 * @param ctx BindContext (expr رشته‌ی callback است، context شامل state).
 * @returns تابع Dispose — observer.disconnect() را اجرا می‌کند.
 *
 * @public
 */
export function processIntersection(
  el: HTMLElement,
  ctx: BindContext,
): () => void {
  const { context } = ctx;
  const callbackExpr = ctx.expr;

  // FEATURE (v1.0.0): compile-once — callbackExpr فقط یک‌بار parse می‌شود.
  const evalFn = compileExpression(callbackExpr);

  // ── SSR Safety Guard ──
  // اگر IntersectionObserver وجود نداشت (SSR یا محیط قدیمی)، no-op.
  if (typeof IntersectionObserver === 'undefined') {
    // #39: logger.warn global fallbacks را خود مدیریت می‌کند (console guard لازم نیست).
    logger.warn(
      '[Zenith zen-intersection] IntersectionObserver is not available in this environment. ' +
        'The directive will be a no-op.',
    );
    return () => {}; // no-op dispose
  }

  // ── ساخت Observer ──
  // threshold: 0.1 یعنی 10% از عنصر باید visible شود.
  // نکته: callback فقط یک‌بار صدا می‌خورد (با unobserve) برای جلوگیری از
  // spam وقتی عنصر چندین بار وارد/خارج viewport می‌شود.
  let observer: IntersectionObserver | null = new IntersectionObserver(
    (entries: IntersectionObserverEntry[]) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          // ارزیابی callbackExpr در context.
          let callback: unknown;
          try {
            callback = evalFn(context);
          } catch (err) {
            reportError(err as Error, 'expression', {
              expression: callbackExpr,
              element: el,
            });
            // اگر ارزیابی خطا داد، observer را قطع می‌کنیم تا دوباره خطا ندهد.
            if (observer) {
              observer.disconnect();
              observer = null;
            }
            return;
          }

          // اگر callback تابع بود، فراخوانی کن.
          if (typeof callback === 'function') {
            try {
              callback(entry);
            } catch (err) {
              reportError(err as Error, 'callback', {
                expression: callbackExpr,
                element: el,
              });
            }
          }

          // فقط یک‌بار — observer را قطع کن.
          observer?.disconnect();
          observer = null;
          break;
        }
      }
    },
    { threshold: 0.1 },
  );

  observer.observe(el);

  return () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };
}
