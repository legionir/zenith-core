export class ZenIdleLock {
  /**
   * Tracks user activity and triggers a lock function if idle for too long.
   */
  static apply(root: HTMLElement, context: Record<string, unknown>): () => void {
    if (typeof window === 'undefined') return () => undefined;
    const elements = root.querySelectorAll<HTMLElement>('[zen-idle-lock]');
    const cleanups: (() => void)[] = [];

    elements.forEach(el => {
      const lockMethod = el.getAttribute('zen-idle-lock');
      const timeoutAttr = el.getAttribute('data-zen-timeout') || '60000';
      const timeoutMs = parseInt(timeoutAttr, 10) || 60000;

      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      const resetTimer = () => {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          const fn = lockMethod ? context[lockMethod] : undefined;
          if (typeof fn === 'function') {
            (fn as () => void).call(context);
          }
        }, timeoutMs);
      };

      const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];

      activityEvents.forEach(event => {
        window.addEventListener(event, resetTimer, { passive: true });
      });

      resetTimer();

      cleanups.push(() => {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        activityEvents.forEach(event => {
          window.removeEventListener(event, resetTimer);
        });
      });
    });

    return () => cleanups.forEach(fn => fn());
  }
}
