// packages/runtime/src/directives/island.ts

import { logger } from '@zenith/logger';
// FEATURE (v1.2.0): zen-island — Islands Architecture hydration control.
//
// This directive defers processing of an element's children until a certain
// hydration condition is met. It supports three modes:
//
//   zen-island="visible" — children are processed when the element enters the
//                          viewport (via IntersectionObserver). Falls back to
//                          `idle` if IntersectionObserver is unavailable.
//   zen-island="idle"    — children are processed when the browser is idle
//                          (via requestIdleCallback). Falls back to
//                          setTimeout(50) if rIC is unavailable.
//   zen-island="load"    — children are processed immediately (synchronously).
//                          Useful when you want the placeholder extraction
//                          behavior but not the deferral.
//
// Placeholder support:
//   A child <template slot="placeholder">…</template> is extracted before
//   deferral. Its content is rendered (cloned) into the element so the user
//   sees something while the real content has not been hydrated. When the
//   hydration trigger fires, the placeholder clone is removed and the real
//   children are processed.
//
// SSR safety:
//   - All browser-API access (IntersectionObserver, requestIdleCallback,
//     setTimeout) is guarded with `typeof … !== 'undefined'` checks so the
//     directive is a no-op during server rendering.

import type { BindContext } from '@zenith/runtime-core';

/**
 * Signature of the walker-supplied `processChildren` callback.
 * @public
 */
export type IslandProcessChildren = (
  el: HTMLElement,
  options: { context: Record<string, unknown>; disposes: (() => void)[] },
) => void;

/**
 * پردازش دایرکتیو zen-island روی یک عنصر.
 *
 * @param el عنصر HTML (حاوی zen-island).
 * @param ctx BindContext (expr، context، processChildren و disposes از ctx گرفته می‌شوند).
 * @returns تابع Dispose برای پاکسازی.
 *
 * @public
 */
export function processIsland(
  el: HTMLElement,
  ctx: BindContext,
): () => void {
  const { context, processChildren, disposes } = ctx;
  const mode = ctx.expr || 'load';

  // استخراج placeholder (اگر وجود داشته باشد)
  const placeholderTemplate = el.querySelector('template[slot="placeholder"]');
  let placeholderClone: Node | null = null;

  if (placeholderTemplate) {
    placeholderClone = (placeholderTemplate as HTMLTemplateElement).content.cloneNode(true);
    el.appendChild(placeholderClone);
    placeholderTemplate.remove();
  }

  let hydrated = false;
  let childrenDispose: (() => void) | null = null;
  let triggerDispose: (() => void) | null = null;

  const hydrate = () => {
    if (hydrated) return;
    hydrated = true;

    // حذف placeholder
    if (placeholderClone && placeholderClone.parentNode === el) {
      el.removeChild(placeholderClone);
      placeholderClone = null;
    }

    // رندر فرزندان واقعی
    const rowDisposes: (() => void)[] = [];
    processChildren(el, { context, disposes: rowDisposes });
    childrenDispose = () => {
      for (const d of rowDisposes) {
        try {
          d();
        } catch {}
      }
      rowDisposes.length = 0;
    };
    disposes.add(childrenDispose);
  };

  // ── انتخاب استراتژی بر اساس mode ──
  if (mode === 'load') {
    // فوری — همزمان رندر شود
    hydrate();
  } else if (mode === 'idle') {
    const schedule = () => {
      if (typeof requestIdleCallback !== 'undefined') {
        triggerDispose = () => {};
        requestIdleCallback(hydrate);
      } else {
        const t = setTimeout(hydrate, 50);
        triggerDispose = () => clearTimeout(t);
      }
    };
    if (typeof document !== 'undefined' && document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', schedule);
    } else {
      schedule();
    }
  } else if (mode === 'visible') {
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            hydrate();
          }
        }
      });
      observer.observe(el);
      triggerDispose = () => observer.disconnect();
    } else {
      // Fallback به idle
      const t = setTimeout(hydrate, 50);
      triggerDispose = () => clearTimeout(t);
    }
  } else {
    logger.warn(
      `[Zenith zen-island] Unknown mode "${mode}". Using 'load'.`,
    );
    hydrate();
  }

  return () => {
    if (triggerDispose) triggerDispose();
    if (childrenDispose) childrenDispose();
    if (placeholderClone && placeholderClone.parentNode === el) {
      el.removeChild(placeholderClone);
    }
  };
}
