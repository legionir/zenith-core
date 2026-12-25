interface ModelStateNode {
  get(): unknown;
  set(value: unknown): void;
  subscribe(listener: (val: unknown) => void): () => void;
}

function isModelStateNode(node: unknown): node is ModelStateNode {
  return (
    typeof node === 'object' &&
    node !== null &&
    typeof (node as ModelStateNode).get === 'function' &&
    typeof (node as ModelStateNode).set === 'function' &&
    typeof (node as ModelStateNode).subscribe === 'function'
  );
}

export class ZenReactive {
  /**
   * Scans a root element for [zen-model] attributes and creates two-way bindings with reactive states.
   * Returns a dispose function to detach subscriptions and listeners.
   */
  static applyModel(
    root: HTMLElement | null | undefined,
    context: Record<string, unknown>
  ): () => void {
    if (typeof document === 'undefined' || !root) return () => undefined;

    const cleanups: (() => void)[] = [];
    const models = root.querySelectorAll('[zen-model]');

    models.forEach((el) => {
      const modelKey = el.getAttribute('zen-model');
      if (!modelKey || !(modelKey in context)) return;
      const stateNode = context[modelKey];
      if (!isModelStateNode(stateNode)) return;

      const input = el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      const syncToDom = (val: unknown) => {
        if (input instanceof HTMLInputElement && input.type === 'checkbox') {
          input.checked = Boolean(val);
          return;
        }
        const nextStr = val == null ? '' : String(val);
        if (input.value !== nextStr) {
          input.value = nextStr;
        }
      };

      const unsub = stateNode.subscribe(syncToDom);
      syncToDom(stateNode.get());

      const onInput = (e: Event) => {
        const target = e.target as HTMLInputElement;
        if (target.type === 'checkbox') {
          stateNode.set(target.checked);
        } else {
          stateNode.set(target.value);
        }
      };

      el.addEventListener('input', onInput);
      cleanups.push(() => {
        unsub();
        el.removeEventListener('input', onInput);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }
}
