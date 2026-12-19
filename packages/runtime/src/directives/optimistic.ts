// packages/runtime/src/directives/optimistic.ts
//
// FEATURE (v1.2.0): zen-optimistic — Optimistic update directive.
//
// Applies an optimistic update on click, awaits a registered action, and
// either keeps the optimistic state on success or rolls back on error. Both
// the optimistic and rollback expressions are compiled with compileExpression
// so they can perform arbitrary state mutations.
//
// Usage:
//   <button zen-optimistic=\"$count.set($count.get() + 1)\"
//            data-rollback=\"$count.set($count.get() - 1)\"
//            data-action=\"increment\">+1</button>
//
// Implementation notes:
//   - On click, `optimisticExpr` is evaluated (this should mutate state).
//   - The named action (read from `data-action`) is then awaited with the
//     proper ActionContext: { state, event, element }.
//   - On success: nothing else happens — the optimistic state is kept.
//   - On error: `rollbackExpr` is evaluated to revert the state.
//
// SSR safety:
//   - All work is done in event handlers, so the directive itself is safe to
//     import on the server. `compileExpression` and `getAction` are also SSR
//     safe.

import { compileExpression } from '@zenith/expressions';
import { getAction } from '@zenith/actions';
import { logger } from '@zenith/logger';
import { reportError } from '@zenith/error-boundary';
import type { BindContext } from '@zenith/runtime-core';

/**
 * Process the `zen-optimistic` directive.
 *
 * @param el             Element carrying `zen-optimistic`.
 * @param ctx            BindContext (expr = optimisticExpr, context = reactive context).
 * @param rollbackExpr   Expression to apply on action failure.
 * @returns Dispose function — removes the click listener.
 *
 * @public
 */
export function processOptimistic(
  el: HTMLElement,
  ctx: BindContext,
  rollbackExpr?: string,
): () => void {
  const { context, state } = ctx;
  const optimisticExpr = ctx.expr;

  // FEATURE (v1.0.0): compile-once — expr فقط یک‌بار parse می‌شود.
  const optimisticFn = compileExpression(optimisticExpr);
  const rollbackFn = rollbackExpr ? compileExpression(rollbackExpr) : undefined;

  // Previously, a hung action (network stall, deadlock, never-resolving
  // promise) would leave the optimistic state applied forever and the
  // button stuck in "loading". Now we wrap the action in Promise.race
  // against a 10s timeout — on timeout we treat it as an error: rollback
  // the optimistic state and report a TimeoutError so the developer sees
  // the failure in the error boundary.
  const ACTION_TIMEOUT_MS = 10_000;

  const onClick = async (event: Event) => {
    // 1) Apply optimistic update.
    try {
      optimisticFn(context);
    } catch (err) {
      reportError(err as Error, 'expression', {
        expression: optimisticExpr,
        element: el,
      });
      return;
    }

    // 2) Read action name from data-action attribute.
    const actionName = el.getAttribute('data-action');
    if (!actionName) {
      logger.warn(
        `[zen-optimistic] No data-action attribute on element; cannot await action.`,
      );
      return;
    }

    // 3) Get the registered action.
    const action = getAction(actionName);
    if (!action) {
      reportError(
        new Error(`[zen-optimistic] Action "${actionName}" is not registered.`),
        'action',
        { element: el },
      );
      return;
    }

    // 4) Await the action with timeout.
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(
          new Error(
            `[zen-optimistic] Action "${actionName}" timed out after ` +
              `${ACTION_TIMEOUT_MS / 1000}s. Rolling back optimistic state.`,
          ),
        );
      }, ACTION_TIMEOUT_MS);
    });
    try {
      await Promise.race([
        Promise.resolve(action({ state, event, element: el })),
        timeoutPromise,
      ]);
      // Success: keep the optimistic state.
    } catch (err) {
      reportError(err as Error, 'action', { element: el });
      // Rollback on error (covers both action rejection AND timeout).
      if (rollbackFn) {
        try {
          rollbackFn(context);
        } catch (e2) {
          reportError(e2 as Error, 'expression', {
            expression: rollbackExpr || '',
            element: el,
          });
        }
      }
    } finally {
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
        timeoutHandle = null;
      }
    }
  };

  el.addEventListener('click', onClick);

  return () => {
    el.removeEventListener('click', onClick);
  };
}
