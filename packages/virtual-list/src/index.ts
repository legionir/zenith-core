import { effect } from '@zenith/state';
import { evaluateExpression } from '@zenith/expressions';

export type ProcessChildrenFn = (
  node: HTMLElement,
  context: Record<string, any>,
  disposes: Array<() => void>,
) => void;

export function processVirtualList(
  containerEl: HTMLElement,
  itemsExpr: string,
  context: Record<string, any>,
  processChildren: ProcessChildrenFn,
  disposes: Array<() => void>,
) {
  const tpl = containerEl.querySelector('template');
  if (!tpl) {
    return { scrollToIndex: () => {}, dispose: () => {} };
  }

  const estimatedHeight = Math.max(10, Number(containerEl.getAttribute('zen-item-height')) || 40);
  const buffer = Math.max(1, Number(containerEl.getAttribute('zen-buffer')) || 5);
  const isDynamic = containerEl.getAttribute('zen-dynamic-heights') === 'true';

  const templateContent = tpl.content;
  tpl.remove();

  containerEl.style.overflowY = 'auto';
  containerEl.style.position = 'relative';

  const spacer = document.createElement('div');
  spacer.style.position = 'relative';
  spacer.style.width = '100%';
  containerEl.appendChild(spacer);

  let items: any[] = [];
  let measuredHeights: number[] = [];
  let prefixSums: number[] = [0];
  let renderedNodes = new Map<number, { el: HTMLElement; disposes: Array<() => void> }>();
  let rafPending = false;

  const rebuildPrefixSums = () => {
    prefixSums = new Array(items.length + 1);
    prefixSums[0] = 0;
    for (let i = 0; i < items.length; i++) {
      prefixSums[i + 1] = prefixSums[i] + (measuredHeights[i] ?? estimatedHeight);
    }
    spacer.style.height = `${prefixSums[items.length]}px`;
  };

  const findStartIndex = (scrollTop: number): number => {
    if (!isDynamic) {
      return Math.max(0, Math.floor(scrollTop / estimatedHeight));
    }
    let lo = 0;
    let hi = items.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (prefixSums[mid + 1] <= scrollTop) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return Math.max(0, Math.min(items.length - 1, lo));
  };

  const findEndIndex = (startIdx: number, viewportBottom: number): number => {
    if (!isDynamic) {
      return Math.min(items.length - 1, Math.ceil(viewportBottom / estimatedHeight));
    }
    let lo = startIdx;
    let hi = items.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (prefixSums[mid] < viewportBottom) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return Math.min(items.length - 1, lo);
  };

  let resizeObserver: ResizeObserver | null = null;
  if (isDynamic && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const idxAttr = el.getAttribute('data-zen-virtual-index');
        if (idxAttr === null) continue;
        const idx = Number(idxAttr);
        const h = entry.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight;
        if (h > 0 && Math.abs((measuredHeights[idx] ?? estimatedHeight) - h) > 0.5) {
          measuredHeights[idx] = h;
          changed = true;
        }
      }
      if (changed) {
        rebuildPrefixSums();
        for (const [idx, entry] of renderedNodes) {
          entry.el.style.top = `${prefixSums[idx]}px`;
        }
      }
    });
  }

  const renderVisible = () => {
    rafPending = false;
    if (items.length === 0) {
      for (const entry of renderedNodes.values()) {
        resizeObserver?.unobserve(entry.el);
        entry.disposes.forEach((d) => d());
        entry.el.remove();
      }
      renderedNodes.clear();
      return;
    }

    const scrollTop = containerEl.scrollTop;
    const viewportHeight = containerEl.clientHeight || 320;
    const rawStart = findStartIndex(scrollTop);
    const rawEnd = findEndIndex(rawStart, scrollTop + viewportHeight);
    const start = Math.max(0, rawStart - buffer);
    const end = Math.min(items.length - 1, rawEnd + buffer);

    // Dispose items out of range
    for (const [idx, entry] of renderedNodes.entries()) {
      if (idx < start || idx > end) {
        resizeObserver?.unobserve(entry.el);
        entry.disposes.forEach((d) => d());
        entry.el.remove();
        renderedNodes.delete(idx);
      }
    }

    // Create missing items in range
    const frag = document.createDocumentFragment();
    for (let i = start; i <= end; i++) {
      const topOffset = isDynamic ? prefixSums[i] : i * estimatedHeight;
      if (renderedNodes.has(i)) {
        renderedNodes.get(i)!.el.style.top = `${topOffset}px`;
        continue;
      }

      const clone = templateContent.cloneNode(true) as DocumentFragment;
      const el = clone.firstElementChild as HTMLElement | null;
      if (!el) continue;

      el.setAttribute('data-zen-virtual-index', String(i));
      el.style.position = 'absolute';
      el.style.top = `${topOffset}px`;
      el.style.left = '0';
      el.style.right = '0';

      const rowContext = Object.create(context);
      rowContext.item = items[i];
      rowContext.$item = items[i];
      rowContext.index = i;
      rowContext.$index = i;

      const rowDisposes: Array<() => void> = [];
      processChildren(el, rowContext, rowDisposes);

      renderedNodes.set(i, { el, disposes: rowDisposes });
      frag.appendChild(el);
      resizeObserver?.observe(el);
    }

    if (frag.childNodes.length > 0) {
      spacer.appendChild(frag);
    }
  };

  const scheduleRender = () => {
    if (rafPending) return;
    rafPending = true;
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(renderVisible);
    } else {
      renderVisible();
    }
  };

  const onScroll = () => scheduleRender();
  containerEl.addEventListener('scroll', onScroll, { passive: true });

  const stopEffect = effect(() => {
    const evaluated = evaluateExpression(itemsExpr, context);
    const nextItems = Array.isArray(evaluated) ? evaluated : [];

    for (const entry of renderedNodes.values()) {
      resizeObserver?.unobserve(entry.el);
      entry.disposes.forEach((d) => d());
      entry.el.remove();
    }
    renderedNodes.clear();

    items = nextItems;
    measuredHeights = new Array(items.length).fill(estimatedHeight);
    rebuildPrefixSums();
    renderVisible();
  });

  const dispose = () => {
    stopEffect();
    containerEl.removeEventListener('scroll', onScroll);
    resizeObserver?.disconnect();
    for (const entry of renderedNodes.values()) {
      entry.disposes.forEach((d) => d());
      entry.el.remove();
    }
    renderedNodes.clear();
  };

  disposes.push(dispose);

  return {
    scrollToIndex(idx: number) {
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      const top = isDynamic ? prefixSums[clamped] : clamped * estimatedHeight;
      containerEl.scrollTo({ top, behavior: 'smooth' });
    },
    dispose,
  };
}

export default {
  processVirtualList,
};
