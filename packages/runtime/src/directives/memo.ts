// packages/runtime/src/directives/memo.ts
//
// FEATURE (v1.2.0): zen-memo — Memoization directive.
//
// This directive wraps the element's children in an effect that only re-runs
// when the value of `memoExpr` changes (using an `Object.is` equality check).
// If the value is referentially equal to the previous run, the children are
// NOT re-processed, saving work for expensive subtrees.
//
// Usage:
//   <div zen-memo="$filterKey">
//     <!-- heavy subtree that should not re-render on every state change -->
//     <li zen-for="$items($filterKey)">...</li>
//   </div>
//
// Implementation notes:
//   - The memo expression is compiled once with `compileExpression`.
//   - Inside an `effect`, we read the memo value. The effect re-runs whenever
//     the memo value (or any signal it reads) changes.
//   - On each effect run, we compare the new memo value to the previous one
//     with `Object.is`. If they are equal, we skip re-processing the children.
//   - When they differ, we dispose the previous children's effects (via the
//     captured disposes array) and re-run `processChildren` to bind the new
//     subtree state.
//   - `zen-memo` attribute is removed after binding so the walker does not
//     re-process it on a re-walk.
//
// SSR safety:
//   - `effect` and `compileExpression` come from `@zenith/state` and
//     `@zenith/expressions` respectively; both are safe to import on the
//     server (the directive itself only runs in a walker context).

import { effect, getOwner, setOwner } from '@zenith/state';
import { compileExpression } from '@zenith/expressions';
import { logger } from '@zenith/logger';
import { reportError } from '@zenith/error-boundary';
import type { BindContext } from '@zenith/runtime-core';

/**
 * Signature of the walker-supplied `processChildren` callback.
 * @public
 */
export type MemoProcessChildren = (
  el: HTMLElement,
  context: Record<string, unknown>,
  disposes: (() => void)[],
) => void;

/**
 * پردازش دایرکتیو zen-memo روی یک عنصر.
 *
 * @param el عنصر HTML (حاوی zen-memo).
 * @param ctx BindContext (expr و context از ctx گرفته می‌شوند).
 * @param processChildren تابعی برای رندر فرزندان (فراخوانی می‌شود وقتی مقدار متغیر شود).
 * @returns تابع Dispose برای پاکسازی.
 *
 * @public
 */
export function processMemo(
  el: HTMLElement,
  ctx: BindContext,
  processChildren: MemoProcessChildren,
): () => void {
  const { context, disposes } = ctx;
  const evalFn = compileExpression(ctx.expr);

  let prevMemo: unknown = undefined;
  let isFirstRun = true;
  let childrenDispose: (() => void) | null = null;

  const disposeEffect = effect(() => {
    let memoValue: unknown;
    try {
      memoValue = evalFn(context);
    } catch (err) {
      reportError(err as Error, 'expression', { expression: ctx.expr, element: el });
      return;
    }

    // اگر مقدار با قبلی برابر است (Object.is)، فرزندان را دوباره رندر نکن.
    if (!isFirstRun && Object.is(memoValue, prevMemo)) return;
    prevMemo = memoValue;
    isFirstRun = false;

    // dispose فرزندان قبلی (اگر وجود داشته باشد)
    if (childrenDispose) {
      try {
        childrenDispose();
      } catch (err) {
        logger.error(
          `[zen-memo] Failed to dispose previous children: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
      childrenDispose = null;
    }

    // رندر فرزندان جدید با context جدید
    const rowDisposes: (() => void)[] = [];
    const previousOwner = getOwner();
    setOwner(null);
    try {
      processChildren(el, context, rowDisposes);
    } finally {
      setOwner(previousOwner);
    }

    childrenDispose = () => {
      for (const d of rowDisposes) {
        try {
          d();
        } catch {}
      }
      rowDisposes.length = 0;
    };

    // ثبت disposal در آرایه‌ی walker برای unmount
    disposes.add(childrenDispose);
  });

  // حذف attribute zen-memo تا walker دوباره پردازش نکند.
  el.removeAttribute('zen-memo');

  return () => {
    disposeEffect();
    if (childrenDispose) {
      try {
        childrenDispose();
      } catch {}
      childrenDispose = null;
    }
  };
}
