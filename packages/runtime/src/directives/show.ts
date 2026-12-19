// packages/runtime/src/directives/show.ts
// دایرکتیو zen-show: نمایش/مخفی کردن عنصر بر اساس شرط.

import { effect } from '@zenith/state';
// FEATURE (v1.0.0): compileExpression — compile-once برای Hot Path.
import { compileExpression } from '@zenith/expressions';
import { reportError } from '@zenith/error-boundary';
import type { BindContext } from '@zenith/runtime-core';

export function processShow(el: HTMLElement, ctx: BindContext): () => void {
  // FEATURE (v1.0.0): compile-once — expr فقط یک‌بار parse می‌شود.
  const evalFn = compileExpression(ctx.expr);
  // FEATURE (v1.0.0): Property Diffing — اگر visible با قبلی برابر است، skip کن.
  let prevVisible: boolean | undefined = undefined;

  const dispose = effect(() => {
    try {
      const visible = Boolean(evalFn(ctx.context));
      if (prevVisible === visible) return;
      prevVisible = visible;
      el.style.display = visible ? '' : 'none';
    } catch (err) {
      reportError(err as Error, 'expression', { expression: ctx.expr, element: el });
    }
  });
  return dispose;
}
