export type Cleanup = () => void;

export interface Disposable {
  dispose(): void;
}

export interface Disposer extends Disposable {
  add(cleanup: Cleanup | Disposable): void;
}

export interface Readable<T> {
  get(): T;
  subscribe?(fn: (value: T) => void): Cleanup;
}

export function createDisposer(): Disposer {
  const cleanups: Array<Cleanup | Disposable> = [];
  let disposed = false;
  return {
    add(item: Cleanup | Disposable) {
      if (disposed) {
        if (typeof item === 'function') item();
        else item.dispose();
      } else {
        cleanups.push(item);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      while (cleanups.length > 0) {
        const item = cleanups.pop();
        if (typeof item === 'function') item();
        else item?.dispose();
      }
    }
  };
}

export function invariant(condition: unknown, message = 'Invariant violation'): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

export function defineDefaults<T extends object>(defaults: T, overrides?: Partial<T>): T {
  return Object.assign({}, defaults, overrides);
}

export function secureId(prefix = 'zen'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function parseDuration(value: string | number): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const match = String(value).trim().match(/^([\d.]+)\s*(ms|s|m|h)?$/);
  if (!match) return 0;
  const n = parseFloat(match[1]);
  const unit = match[2] || 'ms';
  switch (unit) {
    case 's': return n * 1000;
    case 'm': return n * 60 * 1000;
    case 'h': return n * 3600 * 1000;
    default: return n;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createReferenceRegistry<T extends object>() {
  const map = new Map<string, T>();
  return {
    get(id: string) { return map.get(id); },
    set(id: string, val: T) { map.set(id, val); },
    delete(id: string) { map.delete(id); },
    clear() { map.clear(); },
    values() { return Array.from(map.values()); }
  };
}

export default {
  createDisposer,
  invariant,
  defineDefaults,
  secureId,
  parseDuration,
  prefersReducedMotion,
  createReferenceRegistry
};
