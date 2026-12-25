export class ZenWire {
  /**
   * Discovers and routes DOM events to context handlers using zen-on-* attributes.
   * Returns a dispose function to detach all wired event listeners.
   */
  static wireEvents(
    root: HTMLElement | null | undefined,
    context: Record<string, unknown>
  ): () => void {
    if (typeof document === 'undefined' || !root) return () => undefined;

    const cleanups: (() => void)[] = [];
    const allElements = root.querySelectorAll('*');

    allElements.forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        if (!attr.name.startsWith('zen-on-')) return;
        const eventName = attr.name.slice('zen-on-'.length);
        const methodName = attr.value;
        const candidate = context[methodName];

        if (typeof candidate === 'function') {
          const handler = (e: Event) => {
            (candidate as (event: Event) => unknown).call(context, e);
          };
          el.addEventListener(eventName, handler);
          cleanups.push(() => el.removeEventListener(eventName, handler));
        }
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }
}
