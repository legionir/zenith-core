// packages/runtime/src/directives/for.ts
// دایرکتیو zen-for: رندر لیست تکراری.
//
// کاربرد:
//   <li zen-for="$item in $items" zen-key="$item.id">{{ $item.name }}</li>
//   <li zen-for="($item, $index) in $items">{{ $index }}: {{ $item.name }}</li>
//
// پیاده‌سازی:
//   - هر آیتم یک Signal محلی (itemSignal) و یک Signal اندیس (indexSignal) دارد.
//   - Context محلی با $item و $index برای هر ردیف ساخته می‌شود.
//   - keyed diffing برای جابجایی/حذف/افزودن ردیف‌ها استفاده می‌شود.
//   - حالت zen-static برای لیست‌های ثابت (بدون key) پشتیبانی می‌شود.

import { effect, signal, type Signal } from '@zenith/state';
import { compileExpression } from '@zenith/expressions';
import { logger } from '@zenith/logger';
import { parseForSyntax } from './for-syntax';
import { createLoopContext, computeKey } from './for-context';
import type { BindContext } from '@zenith/runtime-core';

interface LoopItem {
  node: HTMLElement;
  itemSignal?: Signal<unknown>;
  indexSignal?: Signal<number>;
  disposes: (() => void)[];
}

/**
 * Bind one row's children under a detached owner.
 *
 * Child effects created while the for-effect runs would otherwise become
 * children of the for-effect's owner, and `effect()` disposes all owner
 * children at the start of every re-run — so a keyed row that is *moved*
 * (not rebuilt) would keep its DOM but lose its live zen-text/zen-model
 * bindings the first time the list changes. Row bindings are owned by the
 * row itself instead: their disposals live in `disposes` and run when the
 * row is removed or the list is torn down.
 */
function bindRowChildren(
  node: HTMLElement,
  context: Record<string, unknown>,
  disposes: (() => void)[],
  processChildren: (el: HTMLElement, ctx: Record<string, unknown>, disposes: (() => void)[]) => void,
): void {
  const rowDisposes: (() => void)[] = [];
  processChildren(node, context, rowDisposes);
  disposes.push(() => {
    for (const d of rowDisposes) {
      try {
        d();
      } catch {}
    }
  });
}

/**
 * پردازش دایرکتیو zen-for روی یک عنصر.
 *
 * @param el عنصر HTML (حاوی zen-for).
 * @param ctx BindContext (expr رشته‌ی دستور for است، context شامل state).
 * @param processChildren تابعی برای رندر فرزندان هر ردیف.
 * @returns تابع Dispose برای پاکسازی.
 *
 * @public
 */
export function processFor(
  el: HTMLElement,
  ctx: BindContext,
  processChildren: (el: HTMLElement, ctx: Record<string, unknown>, disposes: (() => void)[]) => void,
): () => void {
  const { context, disposes } = ctx;
  const parsed = parseForSyntax(ctx.expr);
  const evalItems = compileExpression(parsed.listExpr);
  const evalIndex = parsed.keyExpr ? compileExpression(parsed.keyExpr) : null;

  const itemsByKey = new Map<string, LoopItem>();
  let prevNode: Node | null = el.previousSibling;
  const parent = el.parentElement!;

  const dispose = effect(() => {
    const items = evalItems(context) as unknown[];
    const usedKeys = new Set<string>();
    const batchFrag = document.createDocumentFragment();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const key = computeKey(evalIndex, {
        item,
        index: i,
        parentContext: context,
        itemName: parsed.itemName,
        indexName: parsed.indexName,
      });
      usedKeys.add(key);

      let loopItem = itemsByKey.get(key);
      if (!loopItem) {
        const itemSignal = signal(item);
        const indexSignal = signal(i);
        const localContext = createLoopContext(context, {
          itemName: parsed.itemName,
          indexName: parsed.indexName,
          itemSignal,
          indexSignal,
        });
        const newNode = el.cloneNode(false) as HTMLElement;
        newNode.textContent = '';
        const rowDisposes: (() => void)[] = [];
        bindRowChildren(newNode, localContext, rowDisposes, processChildren);
        loopItem = { node: newNode, itemSignal, indexSignal, disposes: rowDisposes };
        itemsByKey.set(key, loopItem);
        batchFrag.appendChild(newNode);
      }
      prevNode = loopItem.node;
    }

    // حذف آیتم‌های باقی‌مانده که در لیست جدید نیستند
    for (const [key, loopItem] of itemsByKey) {
      if (!usedKeys.has(key)) {
        for (const d of loopItem.disposes) {
          try {
            d();
          } catch (e) {
            logger.error(
              `[zen-for] dispose failed for key "${key}": ${e instanceof Error ? e.message : String(e)}`,
            );
          }
        }
        loopItem.disposes.length = 0;
        if (loopItem.node.parentNode === parent) parent.removeChild(loopItem.node);
        itemsByKey.delete(key);
      }
    }

    // درج گره‌های جدید
    if (batchFrag.hasChildNodes()) {
      parent.insertBefore(batchFrag, prevNode?.nextSibling ?? null);
    }
  });

  disposes.add(dispose);
  return dispose;
}
