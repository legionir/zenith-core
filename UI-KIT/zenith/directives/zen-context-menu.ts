export class ZenContextMenu {
  /**
   * Captures right-click events to trigger custom context menu handlers.
   */
  static apply(root: HTMLElement, context: Record<string, unknown>): void {
    const elements = root.querySelectorAll<HTMLElement>('[zen-context-menu]');

    elements.forEach((el) => {
      const methodName = el.getAttribute('zen-context-menu');

      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();

        const fn = methodName ? context[methodName] : undefined;
        if (typeof fn === 'function') {
          (fn as (payload: { originalEvent: MouseEvent; x: number; y: number }) => void).call(context, {
            originalEvent: e,
            x: e.clientX,
            y: e.clientY,
          });
        }
      });
    });
  }
}
