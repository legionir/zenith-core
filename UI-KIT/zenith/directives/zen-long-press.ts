export class ZenLongPress {
  /**
   * Detects a long press event on an element and triggers a context method
   */
  static apply(root: HTMLElement, context: Record<string, unknown>): () => void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-long-press]');
    const cleanups: (() => void)[] = [];

    elements.forEach(el => {
      const methodName = el.getAttribute('zen-long-press');
      const delayAttr = el.getAttribute('data-zen-delay') || '500';
      const delay = parseInt(delayAttr, 10) || 500;

      let timer: ReturnType<typeof setTimeout> | undefined;

      const start = (e: Event) => {
        timer = setTimeout(() => {
          const fn = methodName ? context[methodName] : undefined;
          if (typeof fn === 'function') {
            (fn as (event: Event) => void).call(context, e);
          }
        }, delay);
      };

      const clear = () => {
        if (timer !== undefined) {
          clearTimeout(timer);
          timer = undefined;
        }
      };

      el.addEventListener('mousedown', start);
      el.addEventListener('touchstart', start, { passive: true });
      el.addEventListener('mouseup', clear);
      el.addEventListener('mouseleave', clear);
      el.addEventListener('touchend', clear);

      cleanups.push(() => {
        clear();
        el.removeEventListener('mousedown', start);
        el.removeEventListener('touchstart', start);
        el.removeEventListener('mouseup', clear);
        el.removeEventListener('mouseleave', clear);
        el.removeEventListener('touchend', clear);
      });
    });

    return () => cleanups.forEach(fn => fn());
  }
}
