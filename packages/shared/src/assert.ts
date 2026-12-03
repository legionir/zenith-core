// packages/shared/src/assert.ts
//
// #141 — invariant با خطای ساختارمند (SPEC §۰.۴ + catalog رزورشدهٔ #171).
// کد اختصاصی `shared` برای آرگومان نامعتبر: ZEN-1090 (بازهٔ schema/options،
// دامنهٔ shared در DEC-020). پیام اختصاصی صداکننده جلوی متن عمومی catalog
// قرار می‌گیرد تا خطا در console قابل‌تشخیص باشد.

import { ZenithError, RESERVED_ERROR_CODES } from '@zenith/errors';

const CODE = 'ZEN-1090';

/** امضای assertion تابع (SPEC §۲.۱: `asserts cond`) — نوعِ تابعِ overloadشدهٔ `invariant`. */
/** @public */
export type InvariantFn = typeof invariant;

/**
 * اگر `cond` falsy باشد `ZenithError` با کد ZEN-1090 پرتاب می‌کند.
 *
 * @param cond شرطی که باید برقرار باشد.
 * @param options پیام فارسی اختصاصی (حداقل یک کاراکتر غیر فاصله) و
 *                `details` برای diagnostics و `cause` برای زنجیرهٔ خطا.
 * @throws {ZenithError} ZEN-1090 — آرگومان نامعتبر.
 
 * @public
 */
export function invariant(
  cond: unknown,
  options: { message: string; details?: Record<string, unknown>; cause?: unknown },
): asserts cond;
/** @deprecated #55 — positional form; use `invariant(cond, { message, details?, cause? })`.  @public */
export function invariant(
  cond: unknown,
  message: string,
  opts?: { details?: Record<string, unknown>; cause?: unknown },
): asserts cond;
export function invariant(
  cond: unknown,
  messageOrOptions:
    string | { message: string; details?: Record<string, unknown>; cause?: unknown },
  opts?: { details?: Record<string, unknown>; cause?: unknown },
): asserts cond {
  if (cond) return;
  const meta = RESERVED_ERROR_CODES[CODE];
  if (!meta) {
    // هرگز نباید رخ دهد (گیت #171 catalog را قفل کرده) — اما fail-fast.
    throw new Error(`[shared] کد ${CODE} در catalog #171 یافت نشد.`);
  }
  const message =
    typeof messageOrOptions === 'string' ? messageOrOptions : messageOrOptions.message;
  const details = typeof messageOrOptions === 'string' ? opts?.details : messageOrOptions.details;
  const cause = typeof messageOrOptions === 'string' ? opts?.cause : messageOrOptions.cause;
  const text = typeof message === 'string' ? message.trim() : '';
  if (text === '') {
    throw new ZenithError({
      code: CODE,
      category: meta.category,
      message: `[${CODE}] ${meta.message} (پیام اختصاصی برای invariant داده نشد.)`,
      suggestion: 'به آرگومان دوم invariant یک پیام فارسی کامل بدهید.',
      docsUrl: `https://zenith.dev/errors/${CODE}`,
    });
  }
  throw new ZenithError({
    code: CODE,
    category: meta.category,
    message: `[${CODE}] ${text}`,
    suggestion: meta.suggestion,
    docsUrl: `https://zenith.dev/errors/${CODE}`,
    details,
    cause,
  });
}
