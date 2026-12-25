import { ZenDevRegistry } from '../dev/registry';
import { zenSignal } from '../core/zen-signals';

type Subscriber<T> = (newValue: T, oldValue: T) => void;

export interface AtomOptions<T> {
  name?: string;
  equals?: (a: T, b: T) => boolean;
  validate?: (val: T) => boolean;
  onInvalid?: (val: T) => void;
  persist?: {
    key: string;
    storage: 'local' | 'session';
  };
}

function getStorage(type: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function atom<T>(initialValue: T, options?: AtomOptions<T>) {
  let value = initialValue;

  if (options?.persist) {
    const storage = getStorage(options.persist.storage);
    const stored = storage?.getItem(options.persist.key) ?? null;
    if (stored !== null) {
      try {
        value = JSON.parse(stored) as T;
      } catch {
        // Keep initialValue if persisted JSON is corrupt
      }
    }
  }

  const sig = zenSignal<T>(value, { equals: options?.equals });
  const atomId = options?.name || `atom_${Math.random().toString(36).substring(2, 7)}`;

  const obj = {
    id: atomId,
    get(): T {
      return sig.get();
    },
    peek(): T {
      return sig.peek();
    },
    set(newValue: T): void {
      if (options?.validate && !options.validate(newValue)) {
        options.onInvalid?.(newValue);
        return;
      }

      sig.set(newValue);

      if (options?.persist) {
        const storage = getStorage(options.persist.storage);
        try {
          storage?.setItem(options.persist.key, JSON.stringify(sig.peek()));
        } catch {
          // Storage quota exceeded or sandboxed
        }
      }
    },
    update(updater: (prev: T) => T): void {
      this.set(updater(sig.peek()));
    },
    subscribe(callback: Subscriber<T>): () => void {
      return sig.subscribe(callback);
    },
    subscribersSize(): number {
      return sig.subscribersSize();
    },
  };

  ZenDevRegistry.registerAtom(atomId, obj);
  return obj;
}
