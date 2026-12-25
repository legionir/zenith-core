export class ZenPersist {
  /**
   * Applies the zen-persist directive to automatically save and restore input values to/from storage.
   * Returns a dispose function to remove listeners cleanly.
   */
  static apply(
    root: HTMLElement | null | undefined,
    storageType: 'local' | 'session' = 'local'
  ): () => void {
    if (typeof window === 'undefined' || !root) return () => undefined;

    let storage: Storage | null = null;
    try {
      storage = storageType === 'local' ? window.localStorage : window.sessionStorage;
    } catch {
      return () => undefined;
    }

    const cleanups: (() => void)[] = [];
    const elements = root.querySelectorAll('[zen-persist]');

    elements.forEach((el) => {
      const key = el.getAttribute('zen-persist');
      if (!key) return;

      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
        try {
          const savedValue = storage!.getItem(key);
          if (savedValue !== null) {
            if (el instanceof HTMLInputElement && el.type === 'checkbox') {
              el.checked = savedValue === 'true';
            } else {
              el.value = savedValue;
            }
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } catch {
          // Storage read blocked
        }

        const onInput = (e: Event) => {
          const target = e.target as HTMLInputElement;
          const val = target.type === 'checkbox' ? String(target.checked) : target.value;
          try {
            storage!.setItem(key, val);
          } catch {
            // Storage write blocked or quota exceeded
          }
        };

        el.addEventListener('input', onInput);
        cleanups.push(() => el.removeEventListener('input', onInput));
      }
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }
}
